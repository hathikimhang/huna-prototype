/* Bằng chứng bổ sung cho tab, hộp thoại và Drawer theo Stitch. Giữ nguyên tệp thiết kế gốc. */
const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('../runtime.cjs').playwright;
const {startAdminAuthContext}=require('./auth-helper.cjs');
const {prepareStitchReference}=require('./phase29-reference.cjs');
const screens=require('./phase29-screens.json');
const root=path.resolve(__dirname,'../..');
const out=path.join(root,'workspace/artifacts/phase-02.9-admin-ui/reference-states');
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const auth=await startAdminAuthContext();let browser;
 try{
  browser=await chromium.launch({channel:'chrome',headless:true});
  const page=await browser.newPage({viewport:{width:1440,height:1024}});
  const results=[],errors=[];page.on('pageerror',e=>errors.push(e.message));
  await prepareStitchReference(page,root,auth.base,screens);
  const go=async id=>{
   const screen=screens.find(s=>s.id===id);
   await page.goto(auth.base+'__stitch__/'+screen.reference.split('stitch-admin-reference/')[1]);
   await page.waitForFunction(()=>[...document.querySelectorAll('style')].some(s=>s.textContent.includes('--tw-')));
   await page.evaluate(()=>document.fonts.ready);
  };
  const shot=async(id,reference)=>{
   await page.screenshot({path:path.join(out,id+'.png'),fullPage:true});
   results.push({id,reference,screenshot:path.relative(root,path.join(out,id+'.png'))});console.log('reference',id);
  };
  await go('settings-overview');
  for(const tab of ['general','payment','shipping','returns','language']){
   await page.locator(`[data-tab="${tab}"]`).click();await shot('settings--'+tab,'17-settings/settings-overview.html');
  }
  await go('admin-profile');await page.locator('main [onclick="openPasswordModal()" ]').click();await shot('profile--password','16-users-roles/admin-profile.html');
  await page.evaluate(()=>closePasswordModal());
  await page.locator('main [onclick="openLogoutModal()"] ').click();await shot('logout--modal','16-users-roles/admin-profile.html');
  await go('media-library');await page.locator('main [onclick^="openDrawer("]').first().click();await shot('media--drawer','12-media/media-library.html');
  await go('contact-list');await page.locator('main [onclick^="openContactDrawer("]').first().click();await shot('contacts--drawer','14-contacts/contact-list.html');
  await go('website-appearance');await page.locator('main [onclick*="header-footer"]').click();await shot('appearance--footer','13-appearance/website-appearance.html');
  fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({results,errors},null,2)+'\n');
  if(errors.length)process.exitCode=1;
 }finally{await browser?.close();await auth.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
