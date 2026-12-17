const {chromium}=require('./runtime.cjs').playwright;const fs=require('fs'),assert=require('assert/strict');
(async()=>{
const b=await chromium.launch({channel:'chrome'}),ctx=await b.newContext({viewport:{width:1440,height:1000}});await ctx.route('https://lh3.googleusercontent.com/**',r=>r.abort());
const p=await ctx.newPage();p.setDefaultTimeout(8000);const routes=JSON.parse(fs.readFileSync('routes.json')).screens,report=[],errors=[];p.on('pageerror',e=>errors.push(e.message));
const BASE=(process.env.HUNA_BASE_URL||'http://127.0.0.1:4175/').replace(/\/?$/,'/');
const go=async(k,q='')=>{await p.goto(BASE+routes[k]+q);await p.waitForTimeout(150)};
const run=async(name,fn)=>{try{await fn();report.push({name,status:'PASS'});console.log('PASS',name)}catch(e){report.push({name,status:'FAIL',error:e.message});console.log('FAIL',name,e.message)}};
await run('Mega menu hover and keyboard, category routing',async()=>{
 await go('mira-home');const nav=p.locator('#primary-nav > div').filter({has:p.locator('a[href*="clothing-list"]')}).first();await nav.hover();assert(await nav.locator('[role="menu"]').isVisible());await p.mouse.move(0,0);await nav.locator('a').first().focus();await nav.locator('a').first().press('ArrowDown');assert(await nav.locator('[role="menuitem"]').first().evaluate(el=>el===document.activeElement));await nav.locator('[role="menuitem"]').nth(1).click();await p.waitForURL('**/pages/02-product-catalog/clothing-list.html?category=*');assert(await p.locator('input[name="category"][value="Áo"]').isChecked());
});
await run('Filter, clear, sort by price and pagination',async()=>{
 await go('fe04-shop-clothing');const count=await p.locator('#product-grid article:visible').count();assert(count>0&&count<=6);
 await p.locator('[data-huna-page="2"]').first().click();assert(p.url().includes('page=2'));await p.locator('[data-huna-page="1"]').click();
 await p.locator('[data-filter-group="material"] .filter-accordion-trigger').click();await p.locator('input[name="material"][value="Linen"]').check();assert(await p.locator('#active-filter-chips').textContent());await p.locator('#active-clear-all-btn').click();assert.equal(await p.locator('input[name="material"]:checked').count(),0);
 await p.locator('#sort-select').selectOption('price-asc');const prices=await p.locator('#product-grid article').evaluateAll(cards=>cards.map(c=>Number([...c.querySelectorAll('.tabular-nums')].find(el=>el.textContent.includes('₫')).textContent.replace(/\D/g,''))));assert.deepEqual(prices,[...prices].sort((a,b)=>a-b));
});
await run('Product gallery, zoom, size guide and tabs',async()=>{
 await go('product-detail-clothing');const thumbCount=await p.locator('.gallery-thumb').count();assert(thumbCount>=1);const thumb=p.locator('.gallery-thumb').nth(thumbCount>1?1:0);await thumb.click();assert.equal(await thumb.getAttribute('aria-pressed'),'true');
 await p.locator('#gallery-zoom-btn').click();assert(await p.locator('#zoom-modal').isVisible());await p.keyboard.press('Escape');assert(!(await p.locator('#zoom-modal').isVisible()));
 await p.locator('#open-size-guide-btn').click();assert(await p.locator('#size-guide-modal').isVisible());await p.locator('#size-guide-close-btn').click();
 const tab=p.locator('.pdp-tab').nth(1);await tab.click();const target=await tab.getAttribute('data-tab-target');assert(await p.locator('#'+target).isVisible());
});
await run('Standalone mini-cart state uses shared quantities',async()=>{
 await go('mira-home');await p.evaluate(()=>HunaProto.reset());
 await p.goto(BASE+'pages/04-shopping-checkout/mini-cart-filled.html');
 const q=await p.evaluate(()=>HunaProto.getState().cart[0].qty);await p.locator('.mini-qty-inc').first().click();assert.equal(await p.evaluate(()=>HunaProto.getState().cart[0].qty),q+1);
 await p.locator('#mini-cart-close-btn').click();await p.waitForTimeout(350);assert(!(await p.locator('#mini-cart-drawer').isVisible()));
});
await run('Registration validation and success with mock account marker',async()=>{
 await go('register');await p.locator('#reg-submit-btn').click();assert(await p.locator('#reg-fullname-err').isVisible());
 await p.locator('#reg-fullname').fill('Khách Demo');await p.locator('#reg-email').fill('demo@huna.example');await p.locator('#reg-password').fill('Demo@2026');await p.locator('#reg-confirm').fill('Demo@2026');await p.locator('#reg-terms').check();await p.locator('#reg-submit-btn').click();await p.waitForURL('**/pages/05-authentication/login.html');assert(await p.evaluate(()=>HunaProto.getState().registrationComplete));
});
await run('Profile save and password-change mock validation',async()=>{
 await go('login');await p.locator('input[type=email]').fill('demo@huna.example');await p.locator('input[type=password]').fill('Demo@2026');await p.locator('#login-submit-btn').click();await p.waitForURL('**/account-overview.html');await go('my-account-profile');await p.locator('#prof-name').fill('Khách Demo');await p.locator('#prof-email').fill('demo@huna.example');await p.locator('#prof-phone').fill('0901234567');await p.locator('#profile-form button[type="submit"]').click();assert(await p.locator('#profile-success').isVisible());assert(await p.evaluate(()=>HunaProto.getState().profileSaved));
 await go('my-account-password');await p.locator('#chg-current').fill('Demo@2025');await p.locator('#chg-new').fill('Demo@2026');await p.locator('#chg-confirm').fill('Demo@2026');await p.locator('#chg-pwd-submit').click();assert(await p.locator('#chg-pwd-success').isVisible());
});
await run('Address add, edit, default and delete persist without entered personal data',async()=>{
 await go('my-account-addresses');const before=await p.locator('.address-card').count();await p.locator('#toggle-new-address-btn').click();
 await p.locator('#addr-name').fill('Private Input Marker');await p.locator('#addr-phone').fill('0901234567');await p.locator('#addr-province').selectOption({index:1});await p.locator('#addr-ward').selectOption({index:1});await p.locator('#addr-street').fill('Private Street Marker');await p.locator('#new-address-form button[type="submit"]').click();assert.equal(await p.locator('.address-card').count(),before+1);
 assert(!(await p.evaluate(()=>JSON.stringify(localStorage))).includes('Private Input Marker'));
 await p.reload();assert.equal(await p.locator('.address-card').count(),before+1);await p.locator('.set-default-addr-btn').first().click();assert.equal(await p.locator('.default-badge').count(),1);
 await p.locator('.address-card').first().getByText('Chỉnh sửa',{exact:true}).click();await p.locator('#addr-province').selectOption({index:1});await p.locator('#addr-ward').selectOption({index:1});await p.locator('#new-address-form button[type="submit"]').click();assert.equal(await p.locator('.address-card').count(),before+1);
 await p.locator('.delete-addr-btn').last().click();assert.equal(await p.locator('.address-card').count(),before);
});
await run('Contact validation, mock success and reset',async()=>{
 await go('contact-us');await p.locator('#contact-submit-btn').click();assert(await p.locator('#error-name').isVisible());await p.locator('#contact-name').fill('Khách Demo');await p.locator('#contact-email').fill('demo@huna.example');await p.locator('#contact-subject').selectOption({index:1});await p.locator('#contact-message').fill('Nội dung góp ý thử nghiệm giao diện Huna.');await p.locator('#contact-privacy').check();await p.locator('#contact-submit-btn').click();await p.waitForTimeout(1300);assert(await p.locator('#contact-success-box').isVisible());await p.locator('#contact-reset-btn').click();assert(await p.locator('#contact-form').isVisible());
});
await run('Newsletter popup validation, mock subscription and close',async()=>{
 await p.goto(BASE+'pages/01-home-brand/newsletter-popup.html');await p.locator('#newsletter-email').fill('demo@huna.example');await p.locator('#newsletter-consent').check();await p.locator('#newsletter-submit-btn').click();await p.waitForTimeout(1000);assert(await p.locator('#newsletter-success').isVisible());await p.locator('#newsletter-close-btn').click();assert(!(await p.locator('#newsletter-popup-wrapper').isVisible()));
});
await run('Email OTP expired state and resend',async()=>{
 await go('forgot-password-otp');await p.evaluate(()=>sessionStorage.setItem('huna_otp_expires','1'));for(let i=0;i<6;i++)await p.locator('.otp-box').nth(i).fill(String(i+1));await p.locator('#otp-submit-btn').click();await p.waitForTimeout(600);assert((await p.locator('#otp-feedback').textContent()).includes('hết hạn'));
 await p.locator('[data-demo-state="expired"]').click();await p.locator('#resend-otp-btn').click();assert((await p.locator('#otp-feedback').textContent()).includes('123456'));
});
report.push({name:'Runtime errors during component tests',status:errors.length?'FAIL':'PASS',errors});fs.writeFileSync('tests/component-results.json',JSON.stringify(report,null,2));await b.close();process.exitCode=report.some(r=>r.status==='FAIL')?1:0;
})().catch(e=>{console.error(e);process.exit(1)});
