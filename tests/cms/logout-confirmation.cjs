/* Kiểm thử hộp thoại xác nhận đăng xuất với Auth API hiện tại và khung Admin dùng chung. */
const assert = require('node:assert/strict');
const { chromium } = require('../runtime.cjs').playwright;
const { startAdminAuthContext } = require('./auth-helper.cjs');

(async () => {
  const auth = await startAdminAuthContext();
  let browser;
  try {
    browser = await chromium.launch({ channel: 'chrome', headless: true });
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    const errors = [];
    let logoutRequests = 0;
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => {
      // Route guard hiện tại nhận mã 401 từ /session khi người dùng chưa đăng nhập.
      if (message.text().includes('401') && new URL(message.location().url || auth.base).pathname === '/api/admin/session') return;
      if (message.type() === 'error') errors.push(message.text());
    });
    page.on('response', response => {
      if (response.status() < 400) return;
      if (response.status() === 401 && new URL(response.url()).pathname === '/api/admin/session') return;
      errors.push(`${response.status()} ${response.url()}`);
    });
    page.on('request', request => {
      if (new URL(request.url()).pathname === '/api/admin/logout') logoutRequests++;
    });
    const go = async route => {
      await page.goto(auth.base + 'admin/#/' + route);
      await page.locator('#admin-main[aria-busy=false], #login-form').waitFor();
    };
    const session = () => page.evaluate(async () => (await fetch('/api/admin/session')).json());
    const storage = () => page.evaluate(() => ({ ...localStorage }));
    const open = async () => {
      await page.locator('[data-action=profile]').click();
      await page.locator('[data-action=logout]').click();
      await page.locator('#admin-dialog[open]').waitFor();
      assert(await page.locator('#admin-profile-menu').isHidden());
      assert.equal(await page.locator('[data-action=profile]').getAttribute('aria-expanded'), 'false');
      assert.equal(logoutRequests, 0);
    };
    await go('login');
    await page.locator('[name=username]').fill(auth.email);
    await page.locator('[name=password]').fill(auth.password);
    await page.locator('#login-form [type=submit]').click();
    await page.waitForURL('**#/dashboard');
    await page.locator('#admin-main[aria-busy=false]').waitFor();
    // Lưu dữ liệu đã chỉnh sửa để bài kiểm thử phát hiện trường hợp tự động reset hoặc xóa nhầm dữ liệu.
    await page.evaluate(async () => {
      const data = await HunaAdmin.service.snapshot();
      data.products[0].name = 'Sản phẩm giữ lại sau đăng xuất';
      localStorage.setItem('huna_admin_phase01_v1', JSON.stringify(data));
      localStorage.setItem('huna_proto_state_v1', JSON.stringify({ logoutPreservation: true }));
    });
    const before = await storage();
    for (const [index, route] of ['dashboard', 'products', 'orders', 'customers'].entries()) {
      await go(route);
      const url = page.url();
      await open();
      assert.equal(await page.locator('#admin-dialog-title').textContent(), 'Xác nhận đăng xuất');
      assert.equal(await page.locator('#admin-dialog-body').textContent(), 'Bạn có chắc chắn muốn đăng xuất khỏi hệ thống HUNA Admin không?');
      assert.equal(await page.locator('.admin-modal-icon').textContent(), 'logout');
      assert.equal(await page.locator('[data-dialog-confirm]').textContent(), 'Đăng xuất');
      assert((await page.locator('#admin-dialog').evaluate(el => getComputedStyle(el).fontFamily)).includes('Quicksand'));
      // Nhấn vào bên trong bề mặt hộp thoại phải giữ hộp thoại đang mở.
      const box = await page.locator('#admin-dialog').boundingBox();
      await page.mouse.click(box.x + 8, box.y + 8);
      assert(await page.locator('#admin-dialog').isVisible());
      if (index === 0) await page.getByRole('button', { name: 'Hủy', exact: true }).click();
      if (index === 1) await page.getByRole('button', { name: 'Đóng popup' }).click();
      if (index === 2) await page.keyboard.press('Escape');
      if (index === 3) await page.mouse.click(5, 5);
      await page.locator('#admin-dialog').waitFor({ state: 'hidden' });
      assert.equal(page.url(), url);
      await page.waitForFunction(() => document.activeElement?.dataset.action === 'profile');
      assert.equal((await session()).authenticated, true);
      assert.equal(logoutRequests, 0);
      assert.deepEqual(await storage(), before);
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await open();
    const confirmBox = await page.locator('[data-dialog-confirm]').boundingBox();
    assert(confirmBox.x >= 0 && confirmBox.x + confirmBox.width <= 390);
    assert(confirmBox.y >= 0 && confirmBox.y + confirmBox.height <= 844);
    await page.screenshot({ path: '/tmp/huna-logout-confirmation-mobile.png' });
    await page.locator('[data-dialog-confirm]').click();
    await page.waitForURL(auth.base + 'admin/#/login');
    await page.locator('#login-form').waitFor();
    assert.equal(logoutRequests, 1);
    assert.equal((await session()).authenticated, false);
    assert.deepEqual(await storage(), before);
    for (const route of ['dashboard', 'products', 'orders', 'customers', 'settings']) {
      await go(route);
      await page.waitForURL(auth.base + 'admin/#/login');
      assert(await page.locator('#login-form').isVisible());
      assert.equal(await page.locator('.admin-header').count(), 0);
    }
    assert.deepEqual(errors, []);
    console.log('PASS: all cancellation paths, shared Header, mobile, logout API, data preservation, protected routes and browser console');
  } finally {
    await browser?.close();
    await auth.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
