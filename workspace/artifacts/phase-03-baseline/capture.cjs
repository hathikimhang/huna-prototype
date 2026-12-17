/* Capture pre-Phase-03 or post-Phase-03 Website screenshots using official tools/serve.py */
const { chromium } = require('../../../tests/runtime.cjs').playwright;
const fs = require('fs'), path = require('path');

const mode = process.argv[2] || 'before';
const base = process.env.HUNA_BASE_URL || 'http://127.0.0.1:4186/';
const outDir = path.resolve(__dirname, mode === 'after' ? 'after' : 'before');
fs.mkdirSync(outDir, { recursive: true });

const pages = [
  ['home', 'pages/01-home-brand/home.html'],
  ['about', 'pages/01-home-brand/about.html'],
  ['clothing-list', 'pages/02-product-catalog/clothing-list.html'],
  ['jewelry-list', 'pages/02-product-catalog/jewelry-list.html'],
  ['collection-list', 'pages/02-product-catalog/collection-list.html'],
  ['collection-detail', 'pages/02-product-catalog/collection-detail.html'],
  ['product-detail', 'pages/02-product-catalog/product-detail-clothing.html'],
  ['search-results', 'pages/02-product-catalog/search-results.html'],
  ['try-on-guide', 'pages/03-virtual-tryon/try-on-guide.html'],
  ['try-on-studio', 'pages/03-virtual-tryon/try-on-clothing-mvp.html'],
  ['wishlist', 'pages/04-shopping-checkout/wishlist.html'],
  ['cart', 'pages/04-shopping-checkout/shopping-cart.html'],
  ['checkout', 'pages/04-shopping-checkout/checkout.html'],
  ['login', 'pages/05-authentication/login.html'],
  ['account-overview', 'pages/06-my-account/account-overview.html'],
  ['news-list', 'pages/07-blog-support/news-list.html'],
  ['contact', 'pages/07-blog-support/contact.html'],
  ['shopping-policy', 'pages/07-blog-support/shopping-policy.html'],
  ['not-found', 'pages/08-system-states/not-found.html']
];

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    page.setDefaultTimeout(10000);
    for (const [name, rel] of pages) {
      await page.goto(base + rel, { waitUntil: 'networkidle' });
      await page.waitForTimeout(350);
      await page.screenshot({ path: path.join(outDir, name + '.png'), fullPage: false });
    }
    console.log(`CAPTURED ${pages.length} ${mode} screenshots in ${outDir}`);
  } finally {
    await browser.close();
  }
})().catch(e => { console.error(e); process.exit(1); });
