/* Bộ kiểm thử tích hợp giao diện CMS chạy trên máy chủ xác thực cục bộ CMS-01. */
const {chromium}=require('../runtime.cjs').playwright;
const {startAdminAuthContext,loginAdmin}=require('./auth-helper.cjs');
const fs=require('fs'),assert=require('assert/strict');
(async()=>{
 const auth=await startAdminAuthContext();
 const base=auth.base;
 const b=await chromium.launch({channel:'chrome',headless:true});
 try{
  const ctx=await b.newContext({viewport:{width:1440,height:1000}}),p=await ctx.newPage();p.setDefaultTimeout(6000);
  const results=[],errors=[];p.on('pageerror',e=>errors.push(e.message));
  const test=async(name,fn)=>{try{await fn();results.push({name,status:'PASS'});console.log('PASS',name);}catch(e){results.push({name,status:'FAIL',error:e.message});console.log('FAIL',name,e.message);}};
  const go=async route=>{await p.goto(base+'pages/09-admin/index.html#/'+route);await p.locator('#admin-main[aria-busy=false],#login-form').waitFor();};
  await loginAdmin(p,base,auth.email,auth.password);
  await p.evaluate(()=>HunaAdmin.service.reset());
  await test('Field Groups render and persist fields on arbitrary content CPTs',async()=>{
   await p.evaluate(async()=>{const A=HunaAdmin;const g=await A.service.save('field-groups',{name:'Thông tin bài viết',slug:'post-details',cpt:'cpt-post',status:'Đang hoạt động'});await A.service.save('fields',{name:'Tác giả hiển thị',slug:'author-label',group:g.id,inputType:'text',required:true,conditionKey:'Luôn hiển thị'});});
   await go('content/new');await p.locator('[name=cpt]').selectOption('cpt-post');assert(await p.locator('[name=custom_author-label]').isVisible());await p.locator('[name=name]').fill('Bài viết thử nghiệm');await p.locator('[name=slug]').fill('bai-viet-thu-nghiem');await p.locator('[name=body]').fill('Nội dung mẫu');await p.locator('[name=custom_author-label]').fill('HUNA Editorial');await p.locator('#record-form [type=submit]').click();await p.waitForURL(/#\/content\/content-/);assert((await p.locator('dl').textContent()).includes('HUNA Editorial'));
   await p.goto(p.url()+'/edit');await p.locator('[name=cpt]').selectOption('cpt-page');assert(await p.locator('[name=custom_author-label]').isHidden());
  });
  await test('Two-attribute variation saves and unordered duplicate combinations are rejected',async()=>{
   await go('variations/new');await p.locator('[name=name]').fill('Blush S Hồng');await p.locator('[name=product]').selectOption('product-1');await p.locator('[name=sku]').fill('HN-TEST-S-ROSE');await p.locator('[name=attribute]').selectOption('attr-size');await p.locator('[name=value]').fill('S');await p.locator('[name=attribute2]').selectOption('attr-color');assert(await p.locator('[name=value2]').isVisible());await p.locator('[name=value2]').fill('Hồng');await p.locator('[name=price]').fill('1890000');await p.locator('[name=stock]').fill('3');await p.locator('#record-form [type=submit]').click();await p.waitForURL(/#\/variations\/variations-/);
   const duplicate=await p.evaluate(async()=>{const A=HunaAdmin;try{await A.service.save('variations',{name:'Duplicate',product:'product-1',sku:'HN-SECOND-TEST',attribute:'attr-color',value:'Hồng',attribute2:'attr-size',value2:'S',price:1890000,stock:1});return false;}catch(e){return !!e.fields?.value;}});assert(duplicate);
  });
  await test('Cross-tab synchronization updates existing list',async()=>{
   await go('promotions');const second=await ctx.newPage();await second.goto(base+'pages/09-admin/index.html#/promotions');await second.locator('#admin-main[aria-busy=false]').waitFor();await second.evaluate(async()=>{await HunaAdmin.service.save('promotions',{name:'Cross-tab coupon',code:'CROSSTAB',discount:5,status:'Đang hoạt động'});});await p.getByText('Cross-tab coupon',{exact:true}).waitFor();await second.close();
  });
  await test('Storage write failure surfaces an error and preserves unsaved form',async()=>{
   await go('promotions/new');await p.locator('[name=name]').fill('Unsaved coupon');await p.locator('[name=code]').fill('UNSAVED');await p.locator('[name=discount]').fill('5');await p.evaluate(()=>{window.cmsOriginalSet=Storage.prototype.setItem;Storage.prototype.setItem=function(key,value){if(key==='huna_admin_phase01_v1')throw new DOMException('Quota','QuotaExceededError');return window.cmsOriginalSet.call(this,key,value);};});
   await p.locator('#record-form [type=submit]').click();await p.locator('#form-feedback').filter({hasText:'Không thể lưu thay đổi'}).waitFor();assert.equal(await p.locator('[name=name]').inputValue(),'Unsaved coupon');await p.evaluate(()=>Storage.prototype.setItem=window.cmsOriginalSet);
  });
  await test('Real empty collection, retry and sample reset',async()=>{
   await p.evaluate(async()=>{const A=HunaAdmin,s=await A.service.snapshot();await A.service.remove('promotions',s.promotions.map(r=>r.id));});await go('promotions');await p.getByText('Chưa có mã giảm giá',{exact:true}).waitFor();await p.evaluate(()=>HunaAdmin.service.reset());
  });
  await test('Built Admin works under dist subdirectory and logs no runtime errors',async()=>{
   await p.goto(base+'dist/pages/09-admin/index.html#/products');await p.locator('#list-search').waitFor();assert.equal(await p.locator('tbody tr').count(),14);assert.deepEqual(errors,[]);
  });
  await test('Latest Try-On and login screenshots at desktop/tablet/mobile',async()=>{
   for(const width of [1440,768,390]){await p.setViewportSize({width,height:1000});await go('tryon');await p.screenshot({path:'workspace/artifacts/cms-phase-01/tryon-'+width+'.png',fullPage:true});await go('login');await p.screenshot({path:'workspace/artifacts/cms-phase-01/login-'+width+'.png',fullPage:true});}
  });
  fs.writeFileSync('tests/cms/integration-results.json',JSON.stringify({results,errors},null,2)+'\n');
  process.exitCode=results.some(r=>r.status==='FAIL')?1:0;
 }finally{
  await b.close();
  await auth.close();
 }
})().catch(e=>{console.error(e);process.exit(1)});
