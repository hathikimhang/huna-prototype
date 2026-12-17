const {chromium}=require('./runtime.cjs').playwright;const fs=require('fs'),assert=require('assert/strict');
(async()=>{
const b=await chromium.launch({channel:'chrome'}),ctx=await b.newContext({viewport:{width:1440,height:1000}});await ctx.route('https://lh3.googleusercontent.com/**',r=>r.abort());const p=await ctx.newPage();p.setDefaultTimeout(8000);const report=[];
const BASE=(process.env.HUNA_BASE_URL||'http://127.0.0.1:4175/').replace(/\/?$/,'/');
const run=async(name,fn)=>{try{await fn();report.push({name,status:'PASS'});console.log('PASS',name)}catch(e){report.push({name,status:'FAIL',error:e.message});console.log('FAIL',name,e.message)}};
await run('Static subdirectory deployment entry and router preserve query',async()=>{
 await p.goto(BASE+'dist/?demo=prefix');await p.waitForURL('**/dist/pages/01-home-brand/home.html?demo=prefix');
 assert((await p.evaluate(()=>HunaRouter.url('pages/04-shopping-checkout/checkout.html'))).includes('/dist/pages/04-shopping-checkout/checkout.html'));
 await p.locator('#primary-nav a[href*="jewelry-list"]').first().click();await p.waitForURL(u=>u.pathname.endsWith('/dist/pages/02-product-catalog/jewelry-list.html'));
});
await p.goto(BASE);
await run('Corrupt LocalStorage recovers to defaults',async()=>{
 await p.evaluate(()=>localStorage.setItem('huna_proto_state_v1','broken-json'));await p.reload();assert.equal(await p.evaluate(()=>HunaProto.getState().cart.length),2);
});
await run('Shared state across tabs remains stable without reload loop',async()=>{
 const second=await ctx.newPage();await second.goto(BASE);let reloads=0;p.on('framenavigated',f=>{if(f===p.mainFrame())reloads++});
 await second.evaluate(()=>HunaProto.toggleWishlist('p8','Áo Sơ Mi Linen Trắng'));await p.waitForTimeout(1000);assert((await p.evaluate(()=>HunaProto.getState().wishlist)).includes('p8'));assert(reloads<=2);await second.close();
});
await run('Global confirmation cancel and confirm, account state',async()=>{
 await p.evaluate(()=>{HunaAuth.login({email:'demo@huna.example',name:'Khách Demo'});});await p.reload();await p.locator('header button[aria-label^="Tài khoản"]').first().click();await p.locator('[data-huna-logout]').click();assert(await p.locator('#huna-confirm-modal').isVisible());await p.locator('[data-huna-cancel]').last().click();assert(await p.evaluate(()=>HunaProto.getState().user.loggedIn));
 await p.locator('header button[aria-label^="Tài khoản"]').first().click();await p.locator('[data-huna-logout]').click();await p.locator('[data-huna-ok]').click();assert.equal(await p.evaluate(()=>HunaProto.getState().user.loggedIn),false);
});
await run('Search empty result and Escape close',async()=>{
 await p.locator('header button[aria-label*="Tìm kiếm"]').click();await p.locator('#huna-search-input').fill('zzzz_no_mock_product');await p.waitForTimeout(400);assert((await p.locator('#huna-search-results').textContent()).includes('Không tìm thấy'));await p.keyboard.press('Escape');assert(!(await p.locator('#huna-global-search-panel').isVisible()));
});
await run('Try-on upload previews local file, cascading selects and mock camera',async()=>{
 await p.goto(BASE+'pages/03-virtual-tryon/try-on-clothing.html');
 await p.locator('#hidden-file-input').setInputFiles({name:'demo-only.png',mimeType:'image/png',buffer:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Wl6I1cAAAAASUVORK5CYII=','base64')});
 await p.waitForTimeout(200);assert((await p.locator('#preview-uploaded-img').getAttribute('src')).startsWith('data:image/png'));
 const audiences=await p.locator('#select-audience option').count();assert(audiences>0);await p.locator('#select-audience').selectOption({index:0});assert(await p.locator('#select-product option').count()>0);
 await p.locator('.method-tab[data-method="camera"]').click();await p.locator('#btn-toggle-camera').click();assert(await p.evaluate(()=>HunaStudio.state.cameraActive));
 assert(!(await p.evaluate(()=>JSON.stringify(localStorage))).includes('data:image/png'));
});
await run('Jewelry product identity, sizes, gallery and unchanged clothing navigation',async()=>{
 await p.goto(BASE+'pages/02-product-catalog/product-detail-clothing.html?id=p6');assert((await p.locator('#product-info-panel h1').textContent()).includes('Nhẫn'));assert.equal(await p.locator('.size-btn').first().textContent(),'5');assert((await p.locator('#primary-nav a').filter({hasText:'Trang phục'}).first().getAttribute('href')).includes('clothing-list.html'));const thumbCount=await p.locator('.gallery-thumb').count();assert(thumbCount>=1);await p.locator('.gallery-thumb').nth(thumbCount>1?1:0).click();assert.equal(await p.locator('#gallery-main-image').getAttribute('src'),await p.evaluate(()=>HunaProto.catalog.find(p=>p.id==='p6').image));
});
await run('Cart coupon persists into checkout with correct discount',async()=>{
 await p.evaluate(()=>HunaProto.reset());await p.goto(BASE+'pages/04-shopping-checkout/shopping-cart.html');await p.locator('#coupon-input').fill('HUNA5');await p.locator('#coupon-form button').click();assert.equal(await p.evaluate(()=>HunaProto.getState().cartCoupon),'HUNA5');await p.locator('#checkout-btn').click();await p.waitForURL(u=>u.pathname.endsWith('/pages/04-shopping-checkout/checkout.html'));assert((await p.locator('#summary-discount').textContent()).includes('310.000'));
});
await run('Cart empty and checkout with no selected items',async()=>{
 await p.evaluate(()=>{HunaProto.getState().cart=[];HunaProto.saveState(HunaProto.getState())});await p.goto(BASE+'pages/04-shopping-checkout/shopping-cart.html');assert(await p.locator('#cart-empty-state').isVisible());
 await p.goto(BASE+'pages/04-shopping-checkout/checkout.html');assert(await p.locator('#place-order-btn').isDisabled());
});
fs.writeFileSync('tests/edge-results.json',JSON.stringify(report,null,2));await b.close();process.exitCode=report.some(r=>r.status==='FAIL')?1:0;
})().catch(e=>{console.error(e);process.exit(1)});
