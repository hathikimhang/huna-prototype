const {chromium}=require('./runtime.cjs').playwright;
const fs=require('fs'); const assert=require('assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 const ctx=await browser.newContext({viewport:{width:1440,height:1000}}); await ctx.route('https://lh3.googleusercontent.com/**',r=>r.abort()); const page=await ctx.newPage();
 const routes=JSON.parse(fs.readFileSync('routes.json')).screens;
 const BASE=(process.env.HUNA_BASE_URL||'http://127.0.0.1:4175/').replace(/\/?$/,'/');
 const report=[]; let errors=[]; page.on('pageerror',e=>errors.push(e.message));
 const go=async(key,q='')=>{await page.goto(BASE+routes[key]+q);await page.waitForTimeout(200)};
 const state=()=>page.evaluate(()=>HunaProto.getState());
 async function test(name,fn){try{await fn();report.push({name,status:'PASS'});console.log('PASS',name)}catch(e){report.push({name,status:'FAIL',error:e.message});console.log('FAIL',name,e.message)} }
 await test('Homepage entry point, query preserved, header/footer routing',async()=>{
  await page.goto(BASE+'?demo=1'); await page.waitForURL('**/pages/01-home-brand/home.html?demo=1');
  assert(await page.locator('header').first().isVisible());
  const a=page.locator('header a[href*="clothing-list"]').first();await a.click(); await page.waitForURL(u=>u.pathname.endsWith('/pages/02-product-catalog/clothing-list.html'));
  await page.locator('footer a[href*="about.html"]').first().click(); await page.waitForURL(u=>u.pathname.endsWith('/pages/01-home-brand/about.html'));
 });
 await test('Header search loading, results, Enter and result product identity',async()=>{
  await go('mira-home');await page.locator('header button[aria-label*="Tìm kiếm"]').click();
  await page.locator('#huna-search-input').fill('Đầm');await page.waitForTimeout(400);
  assert(await page.locator('#huna-search-results a[href*="product-detail-clothing"]').count()>0);
  await page.locator('#huna-search-input').press('Enter');await page.waitForURL('**/pages/02-product-catalog/search-results.html?q=*');
 });
 await test('Homepage wishlist one click and persistence',async()=>{
  await go('mira-home'); await page.evaluate(()=>HunaProto.reset());await page.reload();
  const before=(await state()).wishlist.length;
  await page.locator('.wishlist-toggle-btn').first().click();
  assert.equal(Math.abs((await state()).wishlist.length-before),1);
  const saved=(await state()).wishlist;await page.reload();assert.deepEqual((await state()).wishlist,saved);
 });
 await test('Homepage cart adds once; mini cart opens/closes without scroll loss',async()=>{
  const before=(await state()).cart.reduce((s,p)=>s+p.qty,0);
  await page.locator('.add-to-cart-btn').first().click({force:true});
  assert.equal((await state()).cart.reduce((s,p)=>s+p.qty,0),before+1);
  await page.locator('#huna-global-mini-cart [data-huna-close-cart]').first().click();
  assert(await page.locator('#huna-global-mini-cart').evaluate(el=>el.classList.contains('hidden')));
  await page.evaluate(()=>window.scrollTo(0,300));const y=await page.evaluate(()=>scrollY);
  await page.locator('header button[aria-label*="Giỏ hàng"]').evaluate(el=>el.click());await page.keyboard.press('Escape');
  assert.equal(await page.evaluate(()=>scrollY),y);
 });
 await test('Product card detail identity, variant, qty, cart and wishlist',async()=>{
  await go('mira-home');
  const card=page.locator('article[data-product-id]').first();const name=await card.locator('h3').textContent();
  await card.locator('h3 a').click();await page.waitForURL('**/pages/02-product-catalog/product-detail-clothing.html?id=*');
  assert((await page.locator('#product-info-panel').textContent()).includes(name.trim()));
  await page.locator('#qty-plus-btn').click();const before=(await state()).cart.reduce((s,p)=>s+p.qty,0);
  await page.locator('#add-to-cart-btn').click();assert.equal((await state()).cart.reduce((s,p)=>s+p.qty,0),before+2);
  await page.keyboard.press('Escape');await page.locator('#pdp-wishlist-btn').click();
 });
 await test('Wishlist add-to-cart keeps wishlist, remove persists',async()=>{
  await go('wishlist-filled');const before=(await state()).wishlist.slice();
  await page.locator('.wishlist-add-cart').first().click();assert.deepEqual((await state()).wishlist,before);
  await page.keyboard.press('Escape');await page.locator('.wishlist-remove').first().click();assert.equal((await state()).wishlist.length,before.length-1);
 });
 await test('Cart quantity and selected items persist through reload',async()=>{
  await go('shopping-cart-filled');await page.locator('.qty-inc').first().click();
  const qty=(await state()).cart[0].qty;await page.locator('.cart-item-checkbox').first().uncheck();
  assert.equal((await state()).cart[0].selected,false);await page.reload();
  assert.equal(await page.locator('.qty-value').first().textContent(),String(qty));assert.equal(await page.locator('.cart-item-checkbox').first().isChecked(),false);
 });
 await test('Guest checkout only selected items, success, order detail and leftover cart',async()=>{
  const selected=(await state()).cart.filter(p=>p.selected!==false),left=(await state()).cart.filter(p=>p.selected===false);
  await page.locator('#checkout-btn').click();await page.waitForURL(u=>u.pathname.endsWith('/pages/04-shopping-checkout/checkout.html'));
  assert.equal(await page.locator('#checkout-items-list > *').count(),selected.length);
  await page.locator('#shipping-fullname').fill('Nguyễn Minh Anh');await page.locator('#shipping-phone').fill('0901234567');await page.locator('#shipping-email').fill('demo@huna.example');await page.evaluate(()=>{const p=document.getElementById('shipping-province');p.value='79';p.dispatchEvent(new Event('change',{bubbles:true}));const w=document.getElementById('shipping-ward');w.value='27316';w.dispatchEvent(new Event('change',{bubbles:true}));});await page.locator('#shipping-address').fill('502 Nguyễn Huệ');await page.locator('#terms-checkbox:visible').first().check();
  await page.locator('#place-order-btn:visible').first().click();await page.waitForURL(u=>u.pathname.endsWith('/pages/04-shopping-checkout/order-success.html'));
  const s=await state();assert.deepEqual(s.cart,left);assert.deepEqual(s.lastOrder.items,selected);assert.equal(s.user.loggedIn,false);
  assert((await page.locator('#confirm-order-code').textContent()).includes(s.lastOrder.orderCode));
  await page.locator('#view-order-btn').click();await page.waitForURL('**/pages/04-shopping-checkout/guest-order-detail.html?order=*');
  assert((await page.locator('main').textContent()).includes(s.lastOrder.orderCode));
 });
 await test('Email OTP invalid, valid, reset password success',async()=>{
  await go('forgot-password');await page.locator('input[type="email"]').fill('demo@huna.example');await page.locator('button[type="submit"]').click();
  await page.waitForURL('**/pages/05-authentication/email-otp.html');
  for(let i=0;i<6;i++)await page.locator('.otp-box').nth(i).fill('9');await page.locator('#otp-submit-btn').click();await page.waitForTimeout(700);
  assert((await page.locator('#otp-feedback').textContent()).includes('không chính xác'));
  for(let i=0;i<6;i++)await page.locator('.otp-box').nth(i).fill(String(i+1));await page.locator('#otp-submit-btn').click();await page.waitForURL('**/pages/05-authentication/reset-password.html');
  const pw=page.locator('input[type="password"]');await pw.nth(0).fill('Demo@2026');await pw.nth(1).fill('Demo@2026');await page.locator('button[type="submit"]').click();await page.waitForURL('**/pages/05-authentication/reset-password-success.html');
  assert(!(await page.evaluate(()=>JSON.stringify(localStorage))).includes('Demo@2026'));
 });
 await test('Login, account dropdown and logout synchronize state',async()=>{
  await go('login');await page.locator('input[type="email"]').fill('demo@huna.example');await page.locator('input[type="password"]').fill('Demo@2026');await page.locator('#login-submit-btn').click();await page.waitForURL('**/pages/06-my-account/account-overview.html');
  assert.equal((await state()).user.loggedIn,true);await page.locator('#header-account-btn').click();await page.locator('[data-huna-logout]').click();await page.locator('#huna-confirm-modal [data-huna-ok]').click();await page.waitForURL('**/pages/05-authentication/login.html');assert.equal((await state()).user.loggedIn,false);
 });
 await test('Virtual Try-On guest sample processing result tabs error retry and cart',async()=>{
  await go('virtual-tryon-clothing','?tab=apparel');assert.equal(await page.locator('.l1-tab[aria-selected="true"]').getAttribute('data-tryon-type'),'clothing');
  await page.locator('#btn-switch-sample').click();await page.locator('#btn-start-tryon').click();await page.waitForTimeout(1200);
  assert.equal(await page.evaluate(()=>HunaStudio.state.workspaceState),'result');await page.locator('#tab-view-compare').click();
  const before=(await state()).cart.reduce((s,p)=>s+p.qty,0);await page.locator('#btn-add-all-cart').click();assert((await state()).cart.reduce((s,p)=>s+p.qty,0)>before);
  await page.keyboard.press('Escape');await page.locator('#btn-simulate-error').click();assert.equal(await page.evaluate(()=>HunaStudio.state.workspaceState),'error');await page.locator('#btn-error-retry').click();assert.equal(await page.evaluate(()=>HunaStudio.state.workspaceState),'uploaded');
 });
 await test('Reset demo clears shared and session order/auth state',async()=>{
  await page.evaluate(()=>HunaProto.reset());assert.equal((await state()).user.loggedIn,false);assert.equal(await page.evaluate(()=>sessionStorage.getItem('mira_latest_order')),null);
 });
 fs.mkdirSync('tests/screenshots',{recursive:true});await go('mira-home');await page.screenshot({path:'tests/screenshots/homepage.png',fullPage:true});
 report.push({name:'Runtime errors during flow tests',status:errors.length?'FAIL':'PASS',errors});fs.writeFileSync('tests/flow-results.json',JSON.stringify(report,null,2));
 await browser.close();process.exitCode=report.some(r=>r.status==='FAIL')?1:0;
})().catch(e=>{console.error(e);process.exit(1)});
