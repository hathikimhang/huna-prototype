/* Bộ kiểm thử Playwright toàn diện Phase 02 cho toàn bộ 46 màn hình Admin Stitch, route con và luồng tương tác */
const { chromium } = require('../runtime.cjs').playwright;
const { startAdminAuthContext, loginAdmin } = require('./auth-helper.cjs');
const fs = require('fs'), assert = require('assert/strict');

(async () => {
  const auth = await startAdminAuthContext();
  const base = auth.base;
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
    const page = await ctx.newPage();
    page.setDefaultTimeout(7000);

    const results = [], errors = [], consoleErrors = [], failedResponses = [];
    let loggedIn = false;
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => {
      if (m.type() === 'error') {
        if (!loggedIn && m.text().includes('401')) return;
        consoleErrors.push(m.text());
      }
    });
    page.on('response', r => {
      if (r.url().startsWith(base) && r.status() >= 400) {
        if (!loggedIn && r.status() === 401 && r.url().includes('/api/admin/session')) return;
        if (r.status() === 501 && r.url().includes('/api/admin/change-password')) return;
        failedResponses.push({ url: r.url(), status: r.status() });
      }
    });

    const test = async (name, fn) => {
      try {
        await fn();
        results.push({ name, status: 'PASS' });
        console.log('PASS', name);
      } catch (e) {
        results.push({ name, status: 'FAIL', error: e.message });
        console.log('FAIL', name, e.message);
      }
    };

    const go = async route => {
      await page.goto(base + 'pages/09-admin/index.html#/' + route);
      await page.locator('#admin-main[aria-busy=false],#login-form,#forgot-main').waitFor();
    };

    await loginAdmin(page, base, auth.email, auth.password);
    loggedIn = true;
    await page.evaluate(() => HunaAdmin.service.reset());

    // 1. Kiểm tra toàn bộ route tham số hóa và màn hình chuyên biệt của Phase 02
    const deepRoutes = [
      'forbidden',
      'profile',
      'dashboard',
      'products',
      'products/new-apparel',
      'products/new-jewelry',
      'products/product-1/edit-apparel',
      'products/product-2/edit-jewelry',
      'categories',
      'attributes',
      'collections',
      'orders',
      'orders/order-1',
      'customers',
      'customers/customer-1',
      'customers/customer-1/orders',
      'customers/customer-1/addresses',
      'customers/customer-1/activity',
      'customers/customer-1/tier-history',
      'customer-tiers',
      'promotions',
      'promotions/new',
      'promotions/promo-1',
      'promotions/promo-1/edit',
      'promotions/promo-1/usage',
      'tryon',
      'tryon-config',
      'analytics',
      'personalization-behavior',
      'personalization-settings',
      'personalization-test',
      'posts',
      'posts/new',
      'posts/post-1/edit',
      'pages',
      'pages/home/edit',
      'pages/about/edit',
      'pages/try-on-guide/edit',
      'pages/listing/edit?page=clothing',
      'pages/contact/edit',
      'pages/policy/edit?page=shopping-policy',
      'media-library',
      'appearance-menus',
      'site-identity',
      'admin-branding',
      'contacts',
      'reports',
      'users',
      'users/admin-1',
      'settings'
    ];

    for (const r of deepRoutes) {
      await test('Screen ' + r, async () => {
        await go(r);
        assert(await page.locator('#admin-main h1').count() >= 1, 'Missing h1 on ' + r);
        assert.equal(await page.locator('a[href="#"]').count(), 0, 'Dead href="#" on ' + r);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
        assert(!overflow, 'Horizontal overflow at 1440px on ' + r);
      });
    }

    // 2. Tạo sản phẩm trang phục bằng biểu mẫu chuyên biệt và xác minh ghi chú cài đặt dùng chung
    await test('Apparel form create, Try-On config & persistence', async () => {
      await go('products/new-apparel');
      const txt = await page.locator('#admin-main').textContent();
      assert(!txt.includes('Đánh giá sản phẩm'), 'Must not include product reviews');
      assert(txt.includes('Cài đặt hệ thống'), 'Should reference centralized settings');
      await page.locator('[name=name]').fill('Váy Linen Phase 02');
      await page.locator('[name=sku]').fill('HN-CLO-P02');
      await page.locator('[name=price]').fill('2150000');
      await page.locator('[name=stock]').fill('9');
      await page.locator('#specialty-product-form [type=submit]').click();
      await page.waitForURL(/#\/products\/products-/);
      assert((await page.locator('h1').textContent()).includes('Váy Linen Phase 02'));
    });

    // 3. Kiểm tra ghi chú nội bộ chi tiết đơn hàng và hộp thoại bàn giao vận chuyển
    await test('Order detail internal note & status transition modal', async () => {
      await go('orders/order-1');
      await page.locator('#order-note-form [name=noteText]').fill('Ghi chú kiểm thử Phase 02');
      await page.locator('#order-note-form [type=submit]').click();
      await page.getByText('Ghi chú kiểm thử Phase 02').waitFor();
      await page.locator('[data-order-step="Đang xử lý"]').click();
      await page.locator('[data-order-ship]').waitFor();
      await page.locator('[data-order-ship]').click();
      await page.locator('#ship-code').fill('GHN-P02-888');
      await page.locator('[data-dialog-confirm]').click();
      await page.getByText('GHN-P02-888').first().waitFor();
    });

    // 4. Kiểm tra khóa/mở khóa khách hàng và lưu cấu hình hạng thành viên
    await test('Customer lock/unlock & tier settings persistence', async () => {
      await go('customers/customer-1');
      await page.locator('[data-cust-lock]').click();
      await page.locator('#cust-lock-reason').fill('Kiểm thử khóa tài khoản');
      await page.locator('[data-dialog-confirm]').click();
      await page.locator('[data-cust-unlock]').waitFor();
      await page.locator('[data-cust-unlock]').click();
      await page.locator('[data-cust-lock]').waitFor();

      await go('customer-tiers');
      await page.locator('[name=discountPercent_1]').fill('6');
      await page.locator('#tier-settings-form [type=submit]').click();
      await page.locator('#admin-toast').filter({ hasText: 'Hạng thành viên' }).waitFor();
    });

    // 5. Kiểm tra cấu hình cá nhân hóa và chuyển đổi kịch bản mô phỏng đề xuất
    await test('Personalization settings save & simulator modes', async () => {
      await go('personalization-settings');
      await page.locator('[name=minBehaviorEvents]').fill('4');
      await page.locator('#personalization-settings-form [type=submit]').click();
      await page.locator('#admin-toast').filter({ hasText: 'cá nhân hóa' }).waitFor();

      await go('personalization-test');
      assert((await page.locator('#sim-section-title').textContent()).includes('Sản phẩm nổi bật'));
      await page.locator('#sim-profile').selectOption('jewelry');
      assert((await page.locator('#sim-section-title').textContent()).includes('Dành riêng cho bạn'));
      assert(await page.locator('.sim-product-card').count() >= 4);
    });

    // 6. Kiểm tra trình soạn thảo Bài viết, Field Groups của Trang nội dung và Drawer chi tiết Media
    await test('Post editor, Fixed Page edit & Media drawer Alt Text', async () => {
      await go('posts/new');
      await page.locator('[name=name]').fill('Bài viết kiểm thử Phase 02');
      await page.locator('#post-rte-canvas').click();
      await page.locator('#post-rte-canvas').fill('Nội dung tạp chí HUNA kiểm thử.');
      await page.locator('#post-editor-form [type=submit]').click();
      await page.waitForURL('**#/posts');
      await page.getByText('Bài viết kiểm thử Phase 02').waitFor();

      await go('pages/home/edit');
      await page.locator('[name=heroTitle]').fill('HUNA Soft Minimal Luxury 2026');
      await page.locator('[form=page-edit-form][type=submit]').click();
      await page.locator('#admin-toast').filter({ hasText: 'Trang chủ' }).waitFor();

      await go('media-library');
      await page.locator('[data-open-media]').first().click();
      await page.locator('#drawer-media-alt').fill('Alt text cập nhật Phase 02');
      await page.locator('#drawer-media-save').click();
      await page.locator('#admin-toast').filter({ hasText: 'Alt Text' }).waitFor();
    });

    // 7. Kiểm tra Drawer Liên hệ, Modal Người dùng, 5 tab Cài đặt và hộp thoại xác nhận đăng xuất
    await test('Contacts drawer, Users modal, Settings 5 tabs & Logout modal', async () => {
      await go('contacts');
      await page.locator('[data-open-ct]').first().click();
      await page.locator('#ct-drawer-status').selectOption('Đã phản hồi');
      await page.locator('#ct-drawer-save').click();
      await page.locator('#admin-toast').filter({ hasText: 'liên hệ' }).waitFor();

      await go('users');
      await page.locator('#add-admin-user-btn').click();
      await page.locator('#nu-name').fill('Quản trị viên Test');
      await page.locator('#nu-email').fill('test.admin@huna.vn');
      await page.locator('[data-dialog-confirm]').click();
      await page.getByText('Quản trị viên Test').waitFor();

      await go('settings');
      for (const tab of ['payment', 'shipping', 'returns', 'language', 'general']) {
        await page.locator(`[data-settings-tab="${tab}"]`).click();
      }
      await page.locator('[name=phone_number]').fill('1900 9999');
      await page.locator('[form=settings-form][type=submit]').click();
      await page.locator('#admin-toast').filter({ hasText: 'cài đặt hệ thống' }).waitFor();

      await page.locator('[data-action=profile]').click();
      await page.locator('[data-action=logout]').click();
      assert(await page.locator('#admin-dialog').isVisible());
      await page.getByRole('button', { name: 'Hủy', exact: true }).click();
    });

    // 7b. Kiểm tra tinh gọn Navigation module Giao diện (đúng 3 submenu, Active State, Breadcrumb và chuyển hướng route cũ)
    await test('Streamlined Appearance navigation, active state, breadcrumb & legacy redirects', async () => {
      await go('appearance-menus');
      const items = await page.locator('details[data-nav-group="appearance"] .admin-nav-submenu a').allTextContents();
      assert.deepEqual(items.map(s => s.trim()), ['Menu điều hướng', 'Nhận diện Website', 'Nhận diện Admin']);

      for (const [route, navKey] of [['appearance-menus', 'appearance-menus'], ['site-identity', 'site-identity'], ['admin-branding', 'admin-branding']]) {
        await go(route);
        assert.equal(await page.locator(`#admin-sidebar a[data-nav="${navKey}"]`).getAttribute('aria-current'), 'page');
        assert.equal(await page.locator('details[data-nav-group="appearance"]').evaluate(el => el.open), true);
        assert.equal(await page.locator('#admin-breadcrumb-parent').textContent(), 'Giao diện');
        assert.equal(await page.locator('#admin-breadcrumb-parent').getAttribute('href'), '#/appearance-menus');
      }

      // Kiểm tra vị trí Menu Location đồng bộ đúng với Header & Footer Website
      await go('appearance-menus/locations');
      const locationLabels = await page.locator('.locations-table tbody tr td:first-child').allTextContents();
      assert.deepEqual(locationLabels.map(s => s.trim()), [
        'Header – Primary Menu',
        'Header – Mobile Menu',
        'Footer – Chính sách',
        'Footer – Hỗ trợ khách hàng'
      ]);
      await go('appearance-menus?menu=menu-footer-policy');
      const policyItems = await page.locator('.menu-item-row strong').allTextContents();
      assert.deepEqual(policyItems, ['Chính sách mua hàng', 'Chính sách đổi trả', 'Chính sách bảo mật']);
      await go('appearance-menus?menu=menu-footer-support');
      const supportItems = await page.locator('.menu-item-row strong').allTextContents();
      assert.deepEqual(supportItems, ['Giới thiệu', 'Tra cứu đơn hàng', 'Câu hỏi thường gặp']);

      // Kiểm tra các route cũ tự động chuyển hướng an toàn, không lỗi JS
      await go('website-appearance');
      await page.waitForURL('**#/pages');
      await go('banners');
      await page.waitForURL('**#/pages');
      await go('customize');
      await page.waitForURL('**#/appearance-menus');
    });

    // 8. Kiểm tra hiển thị responsive tại 768px và 390px trên các route chính Phase 02
    const keyResponsive = [
      'dashboard', 'products/new-apparel', 'orders/order-1',
      'customers/customer-1', 'customer-tiers', 'promotions/promo-1',
      'personalization-settings', 'personalization-test', 'posts/post-1/edit',
      'pages/home/edit', 'media-library', 'appearance-menus', 'site-identity', 'admin-branding',
      'contacts', 'reports', 'users/admin-1', 'profile', 'settings', 'forbidden'
    ];
    for (const width of [768, 390]) {
      await test('Responsive Phase 02 routes at ' + width + 'px', async () => {
        await page.setViewportSize({ width, height: 1000 });
        for (const r of keyResponsive) {
          await go(r);
          const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
          assert(!overflow, `Overflow at ${width}px on ${r}`);
        }
      });
    }

    await page.evaluate(() => HunaAdmin.service.reset());

    await test('Zero console errors, page errors & 404 assets', async () => {
      assert.deepEqual(errors, []);
      assert.deepEqual(consoleErrors, []);
      assert.deepEqual(failedResponses, []);
    });

    fs.mkdirSync('workspace/artifacts/cms-phase-02', { recursive: true });
    fs.writeFileSync('workspace/artifacts/cms-phase-02/phase02-screens-results.json', JSON.stringify({
      date: new Date().toISOString().slice(0, 10),
      total: results.length,
      passed: results.filter(r => r.status === 'PASS').length,
      failed: results.filter(r => r.status === 'FAIL').length,
      results, errors, consoleErrors, failedResponses
    }, null, 2) + '\n');

    process.exitCode = results.some(r => r.status === 'FAIL') ? 1 : 0;
  } finally {
    await browser.close();
    await auth.close();
  }
})().catch(e => { console.error(e); process.exit(1); });
