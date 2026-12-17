/* Capture visual acceptance screenshots across Admin modules using official CMS-01 Admin Auth Server */
const { chromium } = require('../../tests/runtime.cjs').playwright;
const { startAdminAuthContext, loginAdmin } = require('../../tests/cms/auth-helper.cjs');
const fs = require('fs'), path = require('path');

const outDir = path.resolve(__dirname, '../../workspace/artifacts/phase-03-admin-audit');
fs.mkdirSync(outDir, { recursive: true });

(async () => {
  const auth = await startAdminAuthContext();
  const base = auth.base;
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 960 } });
    const page = await ctx.newPage();
    page.setDefaultTimeout(8000);

    const report = { adminUrl: base + 'pages/09-admin/index.html', screenshots: [], styleAudit: {} };

    // 1. Login screen
    await page.goto(base + 'pages/09-admin/index.html#/login');
    await page.locator('#login-form').waitFor();
    await page.waitForTimeout(250);
    await page.screenshot({ path: path.join(outDir, '01-login.png'), fullPage: true });
    report.screenshots.push('01-login.png');

    // 2. Forgot password screen
    await page.goto(base + 'pages/09-admin/index.html#/forgot-password');
    await page.locator('#forgot-main').waitFor();
    await page.waitForTimeout(200);
    await page.screenshot({ path: path.join(outDir, '02-forgot-password.png'), fullPage: true });
    report.screenshots.push('02-forgot-password.png');

    // 3. Login with real CMS-01 credentials
    await loginAdmin(page, base, auth.email, auth.password);
    await page.evaluate(() => HunaAdmin.service.reset());

    // Capture computed visual tokens on dashboard
    await page.goto(base + 'pages/09-admin/index.html#/dashboard');
    await page.locator('#admin-main[aria-busy=false]').waitFor();
    await page.waitForTimeout(300);
    report.styleAudit = await page.evaluate(() => {
      const bodyCs = getComputedStyle(document.body);
      const sidebar = document.querySelector('#admin-sidebar');
      const logo = document.querySelector('.admin-brand-logo');
      const primaryBtn = document.querySelector('.admin-button.primary');
      return {
        fontFamily: bodyCs.fontFamily,
        backgroundColor: bodyCs.backgroundColor,
        color: bodyCs.color,
        sidebarWidth: sidebar ? Math.round(sidebar.getBoundingClientRect().width) : 0,
        logoLoaded: logo ? (logo.complete && logo.naturalWidth > 0) : false,
        logoNatural: logo ? `${logo.naturalWidth}x${logo.naturalHeight}` : null,
        primaryBtnBg: primaryBtn ? getComputedStyle(primaryBtn).backgroundColor : null,
        fontsLoaded: [...document.fonts].filter(f => f.status === 'loaded').map(f => `${f.family}:${f.weight}`)
      };
    });

    const routes = [
      ['03-dashboard.png', 'dashboard'],
      ['04-products-list.png', 'products'],
      ['05-product-create-apparel.png', 'products/new-apparel'],
      ['06-product-create-jewelry.png', 'products/new-jewelry'],
      ['07-collections.png', 'collections'],
      ['08-order-detail.png', 'orders/order-1'],
      ['09-customer-detail.png', 'customers/customer-1'],
      ['10-promotion-create.png', 'promotions/new'],
      ['11-tryon-overview.png', 'tryon'],
      ['12-personalization-test.png', 'personalization-test'],
      ['13-post-editor.png', 'posts/post-1/edit'],
      ['14-page-edit-home.png', 'pages/home/edit'],
      ['15-media-library.png', 'media-library'],
      ['16-website-appearance.png', 'website-appearance'],
      ['17-contacts.png', 'contacts'],
      ['18-reports.png', 'reports'],
      ['19-user-detail.png', 'users/admin-1'],
      ['20-admin-profile.png', 'profile'],
      ['21-settings.png', 'settings'],
      ['22-forbidden-403.png', 'forbidden']
    ];

    for (const [file, route] of routes) {
      await page.goto(base + 'pages/09-admin/index.html#/' + route);
      await page.locator('#admin-main[aria-busy=false]').waitFor();
      await page.waitForTimeout(200);
      await page.screenshot({ path: path.join(outDir, file), fullPage: true });
      report.screenshots.push(file);
    }

    fs.writeFileSync(path.join(outDir, 'audit-summary.json'), JSON.stringify(report, null, 2) + '\n');
    console.log('CAPTURED', report.screenshots.length, 'Admin screenshots');
    console.log(JSON.stringify(report.styleAudit, null, 2));
  } finally {
    await browser.close();
    await auth.close();
  }
})().catch(e => { console.error(e); process.exit(1); });
