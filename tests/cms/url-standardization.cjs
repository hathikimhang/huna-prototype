/* Xác minh URL hợp nhất trên một máy chủ: http://localhost:4174/ (Website), http://localhost:4174/admin/ (Admin) và các URL cũ */
const { chromium } = require('../runtime.cjs').playwright;
const { spawn } = require('child_process');
const crypto = require('crypto');
const http = require('http');
const assert = require('assert/strict');
const path = require('path');

const root = path.resolve(__dirname, '../..');
const net = require('net');
const email = 'verify-admin@huna.vn';
const password = 'VerifyPass2026!';
const salt = crypto.randomBytes(16).toString('hex');
const hash = `${salt}:${crypto.scryptSync(password, salt, 64).toString('hex')}`;

function findPort() {
  if (process.env.HUNA_ADMIN_PORT) return Promise.resolve(Number(process.env.HUNA_ADMIN_PORT));
  return new Promise((resolve, reject) => {
    const s = net.createServer();
    s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => resolve(p)); });
    s.on('error', reject);
  });
}

function waitServer(port, retries = 30) {
  return new Promise((resolve, reject) => {
    const attempt = left => {
      const req = http.get(`http://127.0.0.1:${port}/`, res => { res.resume(); resolve(); });
      req.on('error', () => left <= 0 ? reject(new Error(`Server failed to listen on ${port}`)) : setTimeout(() => attempt(left - 1), 150));
    };
    attempt(retries);
  });
}

(async () => {
  const port = await findPort();
  const base = `http://localhost:${port}`;
  const srv = spawn(process.execPath, [path.join(root, 'tools/admin-auth-server.cjs')], {
    cwd: root,
    env: { ...process.env, HUNA_ADMIN_PORT: String(port), HUNA_ADMIN_EMAIL: email, HUNA_ADMIN_PASSWORD_SCRYPT: hash },
    stdio: 'pipe'
  });
  let serverErr = '';
  srv.stderr.on('data', d => { serverErr += d.toString(); });

  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    await waitServer(port);
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    page.setDefaultTimeout(8000);

    const pageErrors = [], consoleErrors = [], failedAssets = [];
    let allowExpected401 = false;
    page.on('pageerror', e => pageErrors.push(e.message));
    page.on('console', m => {
      if (m.type() === 'error') {
        if (allowExpected401 && m.text().includes('401')) return;
        consoleErrors.push(m.text());
      }
    });
    page.on('response', r => {
      if (!r.url().startsWith(base) || r.status() < 400) return;
      const p = new URL(r.url()).pathname;
      if (allowExpected401 && r.status() === 401 && (/\/api\/admin\/session$/.test(p) || p === '/admin/protected-file.json')) return;
      failedAssets.push({ url: r.url(), status: r.status() });
    });

    // 1. Kiểm tra Website tại http://localhost:4174/
    await page.goto(base + '/');
    await page.waitForURL(u => u.pathname.endsWith('/pages/01-home-brand/home.html'));
    assert(await page.locator('header').first().isVisible(), 'Website header visible');
    assert(await page.locator('#product-slider-track article').count() > 0, 'Website products rendered');
    console.log('PASS Website http://localhost:' + port + '/ -> Homepage');

    // 2. Truy cập /admin khi chưa đăng nhập (không dấu gạch chéo cuối) -> chuyển hướng sang /admin/ -> #/login
    allowExpected401 = true;
    await page.goto(base + '/admin');
    await page.waitForURL(u => u.pathname === '/admin/' && u.hash === '#/login');
    await page.locator('#login-form').waitFor();
    const loginLogoOk = await page.evaluate(() => {
      const img = document.querySelector('.auth-logo');
      return !!img && img.complete && img.naturalWidth > 0;
    });
    assert(loginLogoOk, 'Admin login logo loaded at /admin/');
    console.log('PASS Unauthenticated /admin -> /admin/#/login with assets loaded');

    // 3. Route guard từ chối truy cập đường dẫn con dưới /admin/ khi chưa xác thực
    const guardStatus = await page.evaluate(async () => (await fetch('/admin/protected-file.json')).status);
    assert.equal(guardStatus, 401, 'Unauthorized /admin/* subpath must return 401');
    console.log('PASS Route guard blocks unauthorized /admin/* (401)');

    // 4. Đăng nhập thực tế qua CMS-01 tại /admin/#/login -> /admin/#/dashboard
    await page.locator('[name=username]').fill(email);
    await page.locator('[name=password]').fill(password);
    await page.locator('#login-form [type=submit]').click();
    await page.waitForURL(u => u.pathname === '/admin/' && u.hash === '#/dashboard');
    await page.locator('#admin-main[aria-busy=false]').waitFor();
    allowExpected401 = false;

    const dashAssetsOk = await page.evaluate(() => {
      const logo = document.querySelector('.admin-brand-logo');
      return !!logo && logo.complete && logo.naturalWidth > 0 && getComputedStyle(document.body).backgroundColor === 'rgb(250, 246, 242)';
    });
    assert(dashAssetsOk, 'Dashboard CSS and logo loaded at /admin/');
    console.log('PASS Login at /admin/#/login -> /admin/#/dashboard');

    // 5. Kiểm tra hash routing, tải lại trang (không lỗi 404) và hình ảnh trên products, media-library, settings
    for (const hashRoute of ['products', 'media-library', 'settings']) {
      await page.goto(base + '/admin/#/' + hashRoute);
      await page.locator('#admin-main[aria-busy=false]').waitFor();
      assert.equal(new URL(page.url()).pathname, '/admin/');
      assert.equal(new URL(page.url()).hash, '#/' + hashRoute);
      // Xác minh tải lại toàn trang không gặp lỗi 404 và giữ nguyên hash route cùng phiên đăng nhập
      await page.reload();
      await page.locator('#admin-main[aria-busy=false]').waitFor();
      assert.equal(new URL(page.url()).pathname, '/admin/');
      assert.equal(new URL(page.url()).hash, '#/' + hashRoute);
      const brokenImgs = await page.evaluate(() =>
        [...document.querySelectorAll('img')].filter(i => !i.complete || i.naturalWidth === 0).map(i => i.src)
      );
      assert.deepEqual(brokenImgs, [], `Broken images on /admin/#/${hashRoute}: ${brokenImgs}`);
    }
    console.log('PASS Hash routing, page refresh (0 404) & images across /admin/#/products, media-library, settings');

    // 6. Liên kết "Xem website" trên Header Admin điều hướng đúng sang Website cùng cổng và tải lại thành công
    await page.locator('header a', { hasText: 'Xem website' }).click();
    await page.waitForURL(u => u.pathname.endsWith('/pages/01-home-brand/home.html'));
    await page.reload();
    assert(await page.locator('header').first().isVisible(), 'Website header visible after reload');
    console.log('PASS Admin "Xem website" link -> Website Homepage + reload OK');

    // 7. Đường dẫn Admin cũ /pages/09-admin/index.html vẫn hoạt động ổn định với phiên đăng nhập hiện tại
    await page.goto(base + '/pages/09-admin/index.html#/dashboard');
    await page.locator('#admin-main[aria-busy=false]').waitFor();
    assert.equal(new URL(page.url()).pathname, '/pages/09-admin/index.html');
    const legacyImgsBroken = await page.evaluate(() =>
      [...document.querySelectorAll('img')].filter(i => !i.complete || i.naturalWidth === 0).map(i => i.src)
    );
    assert.deepEqual(legacyImgsBroken, [], 'Legacy URL broken images');
    console.log('PASS Legacy URL /pages/09-admin/index.html#/dashboard works cleanly');

    // 8. Kiểm tra khả năng chạy dưới thư mục con /dist/admin/
    await page.goto(base + '/dist/admin/#/products');
    await page.locator('#admin-main[aria-busy=false]').waitFor();
    assert.equal(new URL(page.url()).pathname, '/dist/admin/');
    console.log('PASS Subpath /dist/admin/#/products works cleanly');

    // 9. Đảm bảo không có lỗi runtime, lỗi console hoặc tài nguyên 404
    assert.deepEqual(pageErrors, [], 'Page errors: ' + JSON.stringify(pageErrors));
    assert.deepEqual(consoleErrors, [], 'Console errors: ' + JSON.stringify(consoleErrors));
    assert.deepEqual(failedAssets, [], 'Failed assets: ' + JSON.stringify(failedAssets));
    console.log('PASS Zero page errors, console errors, and 404 assets');
  } finally {
    await browser.close();
    srv.kill('SIGTERM');
    if (serverErr) console.error('Server stderr:', serverErr);
  }
})().catch(e => { console.error('FAIL', e); process.exit(1); });
