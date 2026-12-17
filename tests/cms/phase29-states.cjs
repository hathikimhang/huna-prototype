/* Các màn hình không có trong bản export Stitch cùng trạng thái tab, trống, hộp thoại và Drawer. */
const fs = require('node:fs');
const path = require('node:path');
const {chromium} = require('../runtime.cjs').playwright;
const {startAdminAuthContext, loginAdmin} = require('./auth-helper.cjs');
const phase = process.argv[2] || 'after';
if (!['before','after'].includes(phase)) throw Error('Use before or after');
const root = path.resolve(__dirname,'../..');
const out = path.join(root,'workspace/artifacts/phase-02.9-admin-ui',phase+'-states');
if (phase === 'before' && !process.env.HUNA_PHASE29_BASELINE_DIR && fs.existsSync(path.join(out,'results.json'))) {
 console.log('Preserving recorded before evidence. Set HUNA_PHASE29_BASELINE_DIR to reproduce from the original admin/ source.');
 process.exit(0);
}
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const auth=await startAdminAuthContext();let browser, cleanup;
 try {
  browser=await chromium.launch({channel:'chrome',headless:true});
  const page=await browser.newPage({viewport:{width:1440,height:1024}});
  const errors=[],results=[];
  page.on('pageerror',e=>errors.push({url:page.url(),error:e.message}));
  if(phase==='before') cleanup = await require('./phase29-baseline.cjs').interceptOriginalAdmin(page, root);
  await loginAdmin(page,auth.base,auth.email,auth.password);
  const go=async route=>{
   await page.goto(auth.base+'admin/#/'+route);
   await page.waitForFunction(route=>window.HunaAdmin?.route===route&&!!document.querySelector('#admin-main[aria-busy=false] h1'),route.split(/[/?]/)[0]);
  };
  const shot=async(id,route,kind)=>{
   await page.evaluate(()=>document.fonts.ready);
   await page.screenshot({path:path.join(out,id+'.png'),fullPage:true});
   const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);
   results.push({id,route,kind,screenshot:path.relative(root,path.join(out,id+'.png')),overflow});
   console.log(phase,id);
  };
  const schemas=await page.evaluate(()=>Object.entries(HunaAdmin.schemas).map(([key,s])=>({key,noCreate:s.noCreate,noDelete:s.noDelete,id:HunaAdmin.seed[key]?.[0]?.id})));
  const referenceScreens=require('./phase29-screens.json');
  const covered=new Set(referenceScreens.map(s=>s.route));
  for(const {key,noCreate,id}of schemas){
   for(const route of [key,...(!noCreate?[key+'/new']:[]),...(id?[key+'/'+id,key+'/'+id+'/edit']:[])]){
    if(covered.has(route))continue;
    await go(route);await shot(route.replaceAll('/','--'),route,'route');
   }
   await go(key);
   if(await page.locator('#list-search').count()){
    await page.locator('#list-search').fill('huna-no-results-phase29');
    await page.locator('#table-content .admin-empty').waitFor();
    await shot(key+'--empty',key,'empty');
   }
  }
  for(const route of ['tryon-config','analytics','appearance-menus','appearance-menu-create','appearance-locations','site-identity','admin-branding','banners','customize','posts/new']){
   await go(route);await shot(route.replaceAll('/','--'),route,'route');
  }
  await go('settings');
  for(const tab of ['general','payment','shipping','returns','language']){
   await page.locator(`[data-settings-tab="${tab}"]`).click();await shot('settings--'+tab,'settings','tab');
  }
  await go('profile?tab=password');
  if(await page.locator('#open-password-dialog').count())await page.locator('#admin-dialog[open]').waitFor();
  await shot('profile--password','profile?tab=password','modal');
  await page.keyboard.press('Escape');
  await go('media-library');await page.locator('[data-open-media]').first().click();await shot('media--drawer','media-library','drawer');
  await go('contacts');await page.locator('[data-open-ct]').first().click();await shot('contacts--drawer','contacts','drawer');
  await go('users');await page.locator('#add-admin-user-btn').click();await shot('users--create-modal','users','modal');await page.keyboard.press('Escape');
  await go('customers/customer-1');await page.locator('[data-cust-lock]').click();await shot('customer--lock-modal','customers/customer-1','modal');await page.keyboard.press('Escape');
  await go('dashboard');await page.locator('[data-action=notifications]').click();await shot('notifications--modal','dashboard','modal');await page.keyboard.press('Escape');
  await page.locator('[data-action=profile]').click();await page.locator('[data-action=reset]').click();await shot('reset--modal','dashboard','modal');await page.keyboard.press('Escape');
  await page.locator('[data-action=profile]').click();await shot('account--dropdown','dashboard','dropdown');
  await page.locator('[data-action=logout]').click();await shot('logout--modal','dashboard','modal');await page.keyboard.press('Escape');
  await go('products');
  const details=page.locator('.admin-demo-tools');if(await details.count())await details.locator('summary').click();
  for(const mode of ['loading','error']){
   await page.locator('#demo-state').selectOption(mode);await shot('products--'+mode,'products',mode);
  }
  if (phase === 'after') {
   for (const [route, search, empty] of [
    ['posts','#post-search','#posts-table .admin-empty'],
    ['pages','#page-search','#pages-table .admin-empty'],
    ['users','#user-search','#admin-users-table .admin-empty'],
    ['contacts','#contact-search','#contacts-table .admin-empty'],
    ['media-library','#media-search','#media-library-grid .admin-empty']
   ]) {
    await go(route);await page.locator(search).fill('huna-no-results-phase29');await page.locator(empty).waitFor();await shot(route+'--empty',route,'empty');
   }
   await go('website-appearance');await page.locator('[data-appearance-tab=footer]').click();await shot('appearance--footer','website-appearance','tab');
   await page.locator('[data-appearance-tab=homepage]').click();await page.locator('.appearance-banner-tools > summary').click();await shot('appearance--banners','website-appearance','tab');
  }
  fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({phase,results,errors},null,2)+'\n');
  if(errors.length||results.some(r=>r.overflow))process.exitCode=1;
 } finally { await browser?.close();await auth.close();cleanup?.(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
