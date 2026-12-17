/* Khởi tạo máy chủ xác thực Admin cục bộ tạm thời cho kiểm thử CMS (không hardcode mật khẩu). */
const crypto = require('node:crypto');
const http = require('node:http');
const net = require('node:net');
const path = require('node:path');
const { spawn } = require('node:child_process');

function freePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.unref();
    srv.on('error', reject);
    srv.listen(0, '127.0.0.1', () => {
      const { port } = srv.address();
      srv.close(() => resolve(port));
    });
  });
}

function waitForServer(url, timeoutMs = 8000) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    (function ping() {
      http.get(url, res => { res.resume(); resolve(); })
        .on('error', () => {
          if (Date.now() - start > timeoutMs) reject(new Error('Timeout waiting for ' + url));
          else setTimeout(ping, 100);
        });
    })();
  });
}

async function startAdminAuthContext() {
  if (process.env.HUNA_ADMIN_BASE_URL && process.env.HUNA_ADMIN_EMAIL && process.env.HUNA_ADMIN_PASSWORD) {
    return {
      base: process.env.HUNA_ADMIN_BASE_URL.replace(/\/?$/, '/'),
      email: process.env.HUNA_ADMIN_EMAIL,
      password: process.env.HUNA_ADMIN_PASSWORD,
      close: async () => {},
    };
  }
  const port = Number(process.env.HUNA_ADMIN_TEST_PORT || await freePort());
  const email = process.env.HUNA_ADMIN_EMAIL || 'cms-test@huna.example';
  const password = process.env.HUNA_ADMIN_PASSWORD || ('Huna' + crypto.randomBytes(6).toString('hex') + '9!');
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  const root = path.resolve(__dirname, '../..');
  const child = spawn(process.execPath, [path.join(root, 'tools/admin-auth-server.cjs')], {
    cwd: root,
    env: {
      ...process.env,
      HUNA_ADMIN_PORT: String(port),
      HUNA_ADMIN_EMAIL: email,
      HUNA_ADMIN_PASSWORD_SCRYPT: `${salt}:${hash}`,
    },
    stdio: 'pipe',
  });
  const base = `http://127.0.0.1:${port}/`;
  try {
    await waitForServer(base + 'api/admin/session');
  } catch (err) {
    child.kill();
    throw err;
  }
  return {
    base,
    email,
    password,
    close: async () => { child.kill(); },
  };
}

async function loginAdmin(page, base, email, password) {
  await page.goto(base + 'pages/09-admin/index.html#/login');
  await page.locator('#login-form').waitFor();
  await page.locator('[name=username]').fill(email);
  await page.locator('[name=password]').fill(password);
  await page.locator('#login-form [type=submit]').click();
  await page.waitForURL('**#/dashboard');
  await page.locator('#admin-main[aria-busy=false]').waitFor();
}

module.exports = { startAdminAuthContext, loginAdmin };
