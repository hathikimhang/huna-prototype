/* Xác minh việc sắp xếp lại giao diện vẫn bảo toàn biểu mẫu, xác thực và dữ liệu hiện có. */
const assert = require('node:assert/strict');
const {chromium} = require('../runtime.cjs').playwright;
const {startAdminAuthContext,loginAdmin} = require('./auth-helper.cjs');
(async()=>{
 const auth=await startAdminAuthContext();let browser;
 try {
  browser=await chromium.launch({channel:'chrome',headless:true});
  const page=await browser.newPage({viewport:{width:1440,height:1024}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await loginAdmin(page,auth.base,auth.email,auth.password);
  const go=async route=>{
   await page.goto(auth.base+'admin/#/'+route);
   await page.waitForFunction(route=>HunaAdmin.route===route&&!!document.querySelector('#admin-main[aria-busy=false] h1'),route.split(/[/?]/)[0]);
  };
  await go('dashboard');
  const before=await page.evaluate(async()=>JSON.stringify(await HunaAdmin.service.snapshot()));
  for(const [route,fields]of [
   ['products/new-apparel',['name','sku','price','stock','description','careNote','material','fit','featuredImage','upload','camera','status']],
   ['products/new-jewelry',['name','sku','price','stock','description','careNote','material','jewelryType','stone','custom_jewelry-anchor']],
   ['promotions/new',['name','code','discount','maxDiscount','minOrderValue','usageLimit','startDate','endDate','status','description']],
   ['personalization-settings',['enabled','fallbackToFeatured','minBehaviorEvents','maxDisplayItems','excludeOutOfStock','weight_view','homepageSectionTitleDefault']]
  ]){
   await go(route);
   const result=await page.evaluate(fields=>fields.every(name=>[...document.forms].some(form=>form.elements.namedItem(name))),fields);
   assert(result,route+' lost existing form fields');
  }
  for(const route of ['pages/home/edit','pages/about/edit','pages/try-on-guide/edit','pages/contact/edit','pages/listing/edit','pages/policy/edit']) {
   await go(route);
   const geometry=await page.evaluate(()=>{
    const fields=document.querySelector('#page-field-groups').getBoundingClientRect();
    const aside=document.querySelector('.page-editor-sidebar').getBoundingClientRect();
    return {fieldsLeft:fields.left,fieldsRight:fields.right,asideLeft:aside.left,fieldsWidth:fields.width};
   });
   assert(geometry.fieldsWidth>400 && geometry.fieldsRight<=geometry.asideLeft, route+' fields overlap sidebar');
   await page.setViewportSize({width:390,height:844});
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,route+' mobile overflow');
   await page.setViewportSize({width:1440,height:1024});
  }
  await go('profile');await page.locator('#open-password-dialog').click();
  assert(await page.locator('#admin-dialog[open] #admin-password-form').isVisible());
  await page.locator('#admin-password-form [type=submit]').click();
  await page.getByText('Vui lòng nhập mật khẩu hiện tại.',{exact:true}).waitFor();
  await page.keyboard.press('Escape');
  await page.locator('#admin-dialog').waitFor({state:'hidden'});
  await page.locator('#open-password-dialog').click();
  assert(await page.locator('#admin-dialog #admin-password-form').isVisible());
  await page.getByRole('button',{name:'Đóng popup'}).click();
  await go('categories');
  assert(await page.locator('#inline-create-form').isVisible());
  await page.locator('#inline-create-form [type=submit]').click();
  assert.equal(await page.evaluate(()=>document.querySelector('#inline-create-form').checkValidity()),false);
  await go('collections');assert(await page.locator('#inline-create-form').isVisible());
  assert.equal(await page.locator('#collection-cards-grid').count(),0);
  await go('website-appearance');await page.locator('[data-appearance-tab=footer]').click();
  assert(await page.locator('#appearance-footer-form').isVisible());
  await page.locator('[data-appearance-tab=homepage]').click();
  assert(await page.locator('#appearance-footer-form').isHidden());
  const after=await page.evaluate(async()=>JSON.stringify(await HunaAdmin.service.snapshot()));
  assert.equal(after,before,'UI navigation or cancellation changed mock data');
  assert.deepEqual(errors,[]);
  console.log('PASS: existing form fields, password modal validation/reopening, inline forms, appearance tabs and unchanged data');
 }finally{await browser?.close();await auth.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
