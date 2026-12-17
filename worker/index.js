/* Cloudflare Worker hợp nhất cho HUNA Website (/), HUNA Admin (/admin/) và API xác thực (/api/admin/*) */
import { scryptSync, timingSafeEqual } from 'node:crypto';

const COOKIE_NAME = 'huna_admin_session';
const SESSION_MAX_AGE_SEC = 8 * 60 * 60; // 8 giờ mặc định
const REMEMBER_MAX_AGE_SEC = 7 * 24 * 60 * 60; // 7 ngày khi chọn Ghi nhớ đăng nhập
const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_MAX_ATTEMPTS = 5;

// Bộ đếm giới hạn tốc độ theo isolate để giảm nguy cơ dò mật khẩu
const attempts = new Map();
const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

function jsonResponse(status, payload, extraHeaders = {}) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders
    }
  });
}

function toBase64Url(bytes) {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function fromBase64Url(str) {
  const normalized = str.replace(/-/g, '+').replace(/_/g, '/');
  const pad = normalized.length % 4 ? '='.repeat(4 - (normalized.length % 4)) : '';
  const binary = atob(normalized + pad);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
  return out;
}

function parseCookie(cookieHeader, name) {
  if (!cookieHeader) return '';
  const prefix = name + '=';
  for (const part of cookieHeader.split(';')) {
    const trimmed = part.trim();
    if (trimmed.startsWith(prefix)) return trimmed.slice(prefix.length);
  }
  return '';
}

function buildSessionCookie(value, maxAgeSec, isHttps) {
  const parts = [
    `${COOKIE_NAME}=${value}`,
    'HttpOnly',
    'SameSite=Strict',
    'Path=/',
    `Max-Age=${maxAgeSec}`
  ];
  if (isHttps) parts.push('Secure');
  return parts.join('; ');
}

function isValidEmail(v) {
  return typeof v === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
}

function isValidPassword(v) {
  return typeof v === 'string' && v.length >= 8 && /[A-Za-z]/.test(v) && /[0-9]/.test(v) && !/^\s+$/.test(v);
}

function verifyScryptPassword(plainPassword, storedHash) {
  const [salt, hex] = String(storedHash || '').split(':');
  if (!salt || !hex || !/^[a-f\d]+$/i.test(hex) || hex.length % 2 !== 0) return false;
  const expected = new Uint8Array(hex.length / 2);
  for (let i = 0; i < expected.length; i++) {
    expected[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  const actual = scryptSync(plainPassword, salt, expected.length);
  return timingSafeEqual(expected, actual);
}

function checkRateLimit(clientKey) {
  const now = Date.now();
  const prev = attempts.get(clientKey);
  const item = !prev || prev.until < now ? { count: 0, until: now + RATE_WINDOW_MS } : prev;
  item.count += 1;
  attempts.set(clientKey, item);
  return item.count <= RATE_MAX_ATTEMPTS;
}

// Tạo khóa HMAC-SHA256 ký phiên đăng nhập stateless từ Cloudflare Secret
async function getSigningKey(env) {
  const secretSource = String(env.HUNA_SESSION_SECRET || env.HUNA_ADMIN_PASSWORD_SCRYPT || '').trim();
  if (!secretSource) return null;
  const rawKey = await crypto.subtle.digest('SHA-256', textEncoder.encode('huna-admin-session-v1:' + secretSource));
  return crypto.subtle.importKey('raw', rawKey, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
}

async function signSessionToken(payload, env) {
  const key = await getSigningKey(env);
  if (!key) throw new Error('Chưa cấu hình khóa bí mật phiên đăng nhập.');
  const payloadB64 = toBase64Url(textEncoder.encode(JSON.stringify(payload)));
  const sigBuf = await crypto.subtle.sign('HMAC', key, textEncoder.encode(payloadB64));
  const sigB64 = toBase64Url(new Uint8Array(sigBuf));
  return `${payloadB64}.${sigB64}`;
}

async function verifySessionToken(token, env) {
  if (!token || !token.includes('.')) return null;
  const key = await getSigningKey(env);
  if (!key) return null;
  const [payloadB64, sigB64] = token.split('.');
  if (!payloadB64 || !sigB64) return null;
  try {
    const sigBytes = fromBase64Url(sigB64);
    const valid = await crypto.subtle.verify('HMAC', key, sigBytes, textEncoder.encode(payloadB64));
    if (!valid) return null;
    const data = JSON.parse(textDecoder.decode(fromBase64Url(payloadB64)));
    if (!data || !data.email || !data.exp || data.exp <= Date.now()) return null;
    return data;
  } catch {
    return null;
  }
}

async function getActiveSession(request, env) {
  const token = parseCookie(request.headers.get('Cookie'), COOKIE_NAME);
  return verifySessionToken(token, env);
}

function isSameOrigin(request, url) {
  const origin = request.headers.get('Origin');
  return !origin || origin === url.origin;
}

async function handleAdminApi(request, env, url) {
  if (!isSameOrigin(request, url)) {
    return jsonResponse(403, { error: 'Forbidden' });
  }

  const isHttps = url.protocol === 'https:';
  const pathname = url.pathname;

  // Kiểm tra phiên đăng nhập hiện tại
  if (pathname === '/api/admin/session' && request.method === 'GET') {
    const session = await getActiveSession(request, env);
    if (!session) {
      return jsonResponse(401, { authenticated: false });
    }
    return jsonResponse(200, {
      authenticated: true,
      user: {
        name: session.name,
        email: session.email,
        role: session.role,
        status: 'Đang hoạt động'
      }
    });
  }

  // Đăng nhập quản trị bằng Email + mã băm scrypt lưu trong Cloudflare Secrets
  if (pathname === '/api/admin/login' && request.method === 'POST') {
    const clientIp = request.headers.get('CF-Connecting-IP') || 'unknown';
    if (!checkRateLimit(clientIp)) {
      return jsonResponse(429, { error: 'Bạn đã thử đăng nhập quá nhiều lần. Vui lòng thử lại sau 15 phút.' });
    }

    let input;
    try {
      const rawText = await request.text();
      if (rawText.length > 8192) return jsonResponse(400, { error: 'Dữ liệu yêu cầu vượt giới hạn.' });
      input = JSON.parse(rawText || '{}');
    } catch {
      return jsonResponse(400, { error: 'Dữ liệu không hợp lệ.' });
    }

    const candidate = typeof input.email === 'string' ? input.email.trim().toLowerCase() : '';
    const password = typeof input.password === 'string' ? input.password : '';
    const remember = Boolean(input.remember);

    if (!isValidEmail(candidate) || !isValidPassword(password)) {
      return jsonResponse(400, { error: 'Email hoặc mật khẩu không hợp lệ.' });
    }

    const configuredEmail = String(env.HUNA_ADMIN_EMAIL || '').trim().toLowerCase();
    const configuredHash = String(env.HUNA_ADMIN_PASSWORD_SCRYPT || '').trim();
    const adminName = String(env.HUNA_ADMIN_NAME || 'HUNA Administrator').trim();
    const adminRole = String(env.HUNA_ADMIN_ROLE || 'Quản trị viên').trim();

    if (!configuredEmail || !configuredHash) {
      return jsonResponse(503, { error: 'Chưa cấu hình tài khoản quản trị trên Cloudflare Secrets (HUNA_ADMIN_EMAIL / HUNA_ADMIN_PASSWORD_SCRYPT).' });
    }

    if (candidate !== configuredEmail || !verifyScryptPassword(password, configuredHash)) {
      return jsonResponse(401, { error: 'Email hoặc mật khẩu không chính xác.' });
    }

    const ttlSec = remember ? REMEMBER_MAX_AGE_SEC : SESSION_MAX_AGE_SEC;
    const now = Date.now();
    const user = { name: adminName, email: configuredEmail, role: adminRole, status: 'Đang hoạt động' };
    const token = await signSessionToken({
      name: user.name,
      email: user.email,
      role: user.role,
      iat: now,
      exp: now + ttlSec * 1000
    }, env);

    return jsonResponse(
      200,
      { authenticated: true, email: configuredEmail, user },
      { 'Set-Cookie': buildSessionCookie(token, ttlSec, isHttps) }
    );
  }

  // Đăng xuất và xóa cookie phiên
  if (pathname === '/api/admin/logout' && request.method === 'POST') {
    return jsonResponse(
      200,
      { ok: true },
      { 'Set-Cookie': buildSessionCookie('', 0, isHttps) }
    );
  }

  // Các endpoint cần xác thực hoặc chờ tích hợp Backend chính thức
  if (pathname === '/api/admin/change-password' && request.method === 'POST') {
    const session = await getActiveSession(request, env);
    if (!session) return jsonResponse(401, { error: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.' });
    return jsonResponse(501, { error: 'Cần kho tài khoản bền vững trước khi đổi mật khẩu.' });
  }
  if (pathname === '/api/admin/forgot-password' && request.method === 'POST') {
    return jsonResponse(503, { error: 'Dịch vụ email chưa được cấu hình; chưa gửi liên kết.' });
  }
  if (pathname === '/api/admin/reset-password' && request.method === 'POST') {
    return jsonResponse(503, { error: 'Đặt lại mật khẩu chưa được cấu hình.' });
  }
  if (pathname === '/api/admin/google' && request.method === 'POST') {
    return jsonResponse(503, { error: 'Google OAuth chưa được cấu hình.' });
  }

  return jsonResponse(404, { error: 'Not found' });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // 1. Xử lý toàn bộ API xác thực Admin
    if (url.pathname.startsWith('/api/admin/')) {
      return handleAdminApi(request, env, url);
    }

    // 2. Chuẩn hóa dấu gạch chéo cuối cho đường dẫn vào Admin SPA
    if (url.pathname === '/admin' || url.pathname === '/pages/09-admin') {
      return new Response(null, {
        status: 302,
        headers: {
          Location: url.pathname + '/' + url.search,
          'Cache-Control': 'no-store'
        }
      });
    }

    // 3. Chuyển tiếp yêu cầu tài nguyên tĩnh tới Cloudflare Static Assets (Website & Admin SPA shell)
    if (env.ASSETS) {
      return env.ASSETS.fetch(request);
    }

    return jsonResponse(404, { error: 'Not found' });
  }
};
