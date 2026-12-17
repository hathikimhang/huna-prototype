/* Bộ kiểm thử giao diện CMS Admin chạy trực tiếp trên máy chủ xác thực cục bộ CMS-01. */
const {chromium}=require('../runtime.cjs').playwright;
const {startAdminAuthContext}=require('./auth-helper.cjs');
const fs=require('fs'),assert=require('assert/strict');
const out='workspace/artifacts/cms-phase-01';fs.mkdirSync(out,{recursive:true});
(async()=>{
 const auth=await startAdminAuthContext();
 const base=auth.base;
 const b=await chromium.launch({channel:'chrome',headless:true});
 try{
  const ctx=await b.newContext({viewport:{width:1440,height:1000}}),p=await ctx.newPage();p.setDefaultTimeout(6000);
  const results=[],errors=[],consoleErrors=[],responses=[];
  let allowExpectedAuth401=false;
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(m.type()==='error'){if(allowExpectedAuth401&&m.text().includes('401'))return;consoleErrors.push(m.text());}});
  p.on('response',r=>{
   if(!r.url().startsWith(base)||r.status()<400)return;
   if(allowExpectedAuth401&&r.status()===401&&/\/api\/admin\/(session|login)$/.test(new URL(r.url()).pathname))return;
   responses.push({url:r.url(),status:r.status()});
  });
  const test=async(name,fn)=>{try{await fn();results.push({name,status:'PASS'});console.log('PASS',name);}catch(e){results.push({name,status:'FAIL',error:e.message});console.log('FAIL',name,e.message);}};
  const go=async route=>{await p.goto(base+'pages/09-admin/index.html#/'+route);await p.locator('#admin-main[aria-busy=false],#login-form,#forgot-main').waitFor();};
  const seed=async()=>p.evaluate(async()=>{await HunaAdmin.service.reset();});
  await test('Login guard, invalid credentials, password toggle and valid login',async()=>{
   allowExpectedAuth401=true;
   await go('products');await p.waitForURL('**#/login');
   await p.locator('[name=username]').fill(auth.email);
   await p.locator('[name=password]').fill('WrongPass123');
   await p.locator('#login-form [type=submit]').click();
   await p.locator('#login-feedback').filter({hasText:'không chính xác'}).waitFor();
   await p.locator('#toggle-password').click();assert.equal(await p.locator('[name=password]').getAttribute('type'),'text');
   await p.locator('[name=password]').fill(auth.password);
   await p.locator('#login-form [type=submit]').click();
   await p.waitForURL('**#/dashboard');await p.locator('#dashboard-range').waitFor();
   allowExpectedAuth401=false;
   assert.equal(await p.evaluate(pw=>JSON.stringify(localStorage).includes(pw)||JSON.stringify(sessionStorage).includes(pw),auth.password),false);
  });
  await seed();
  const screens=Object.keys(JSON.parse(fs.readFileSync('routes.json')).admin.screens).filter(k=>!['login','forgot-password'].includes(k));
  for(const route of screens)await test('Route '+route,async()=>{await go(route);assert.equal(new URL(p.url()).hash,'#/'+route);assert(await p.locator('#admin-main h1').count());assert(!(await p.locator('main').textContent()).includes('Không tải được'));assert.equal(await p.locator('iframe').count(),0);assert.equal(await p.locator('a[href="#"]').count(),0);});
  const schemas=await p.evaluate(()=>Object.entries(HunaAdmin.schemas).map(([key,v])=>({key,noCreate:v.noCreate})));
  for(const {key,noCreate} of schemas)await test('Detail/edit/new routes '+key,async()=>{
   const id=await p.evaluate(key=>HunaAdmin.seed[key][0].id,key);await go(key+'/'+id);await p.locator('dl').first().waitFor();await go(key+'/'+id+'/edit');await p.locator('#record-form').waitFor();if(!noCreate){await go(key+'/new');assert(await p.locator('#record-form').isVisible());}
  });
  await test('Create product, duplicate SKU validation, edit, persistence, detail and delete',async()=>{
   await go('products/new');await p.locator('[name=name]').fill('CMS Test Product');await p.locator('[name=sku]').fill('CMS-TEST-001');await p.locator('[name=price]').fill('120000');await p.locator('[name=stock]').fill('5');await p.locator('#record-form [type=submit]').click();await p.waitForURL(/#\/products\/products-/);const url=p.url();await p.reload();await p.locator('h1').filter({hasText:'CMS Test Product'}).waitFor();
   await go('products/new');await p.locator('[name=name]').fill('Duplicate');await p.locator('[name=sku]').fill('CMS-TEST-001');await p.locator('[name=price]').fill('100');await p.locator('[name=stock]').fill('1');await p.locator('#record-form [type=submit]').click();await p.locator('#error-sku').filter({hasText:'đã tồn tại'}).waitFor();
   await p.goto(url+'/edit');await p.locator('[name=name]').fill('CMS Test Product Edited');await p.locator('#record-form [type=submit]').click();await p.waitForURL(url);await go('products');await p.locator('#list-search').fill('CMS Test Product Edited');await p.locator('[data-delete]').click();await p.locator('[data-dialog-confirm]').click();await p.locator('.admin-empty').waitFor();
  });
  await test('Search/filter/pagination/sort/select/bulk-delete and CSV export',async()=>{
   await go('products');await p.locator('[data-action=clear-filters]').click();assert.equal(await p.locator('tbody tr').count(),14);assert(await p.locator('#crud-pagination').isHidden());
   await go('analytics');assert.equal(await p.locator('#analytics-result tbody tr').count(),20);await p.locator('#analytics-pagination [data-page="2"]').click();assert.equal(await p.locator('#analytics-result tbody tr').count(),4);assert((await p.locator('#analytics-pagination').textContent()).includes('Hiển thị 21–24 trên tổng số 24 bản ghi'));
   await go('products');
   await p.locator('[data-action=clear-filters]').click();await p.locator('[data-sort=price]').click();const values=await p.locator('tbody tr td:nth-child(5)').allTextContents();assert(values.length>0);
   await p.locator('[data-status="Bản nháp"]').click();assert.equal(await p.locator('tbody tr').count(),1);await p.locator('[data-action=clear-filters]').click();
   await p.locator('#list-search').fill('nothing-matches-123');assert(await p.locator('.admin-empty').isVisible());await p.locator('[data-action=clear-filters]').click();
   const download=p.waitForEvent('download');await p.locator('[data-action=export]').click();const file=await download;await file.saveAs(out+'/products-export.csv');assert(fs.readFileSync(out+'/products-export.csv','utf8').includes('SKU'));
   await go('promotions/new');await p.locator('[name=name]').fill('Bulk delete fixture');await p.locator('[name=code]').fill('BULKTEST');await p.locator('[name=discount]').fill('5');await p.locator('#record-form [type=submit]').click();await p.waitForURL(/#\/promotions\/promotions-/);await go('promotions');await p.locator('#list-search').fill('Bulk delete fixture');await p.locator('#select-all').check();await p.locator('[data-action=bulk-delete]').click();await p.locator('[data-dialog-confirm]').click();await p.locator('.admin-empty').waitFor();
  });
  await test('Loading, empty, error, retry, service failure and success states',async()=>{
   await go('products');await p.locator('[data-action=clear-filters]').click();await p.locator('.admin-demo-tools > summary').click();await p.locator('#demo-state').selectOption('loading');await p.getByText('Đang tải dữ liệu…',{exact:true}).waitFor();await p.locator('#demo-state').selectOption('empty');await p.getByText('Chưa có dữ liệu (mô phỏng)',{exact:true}).waitFor();await p.locator('#demo-state').selectOption('error');await p.locator('[data-action=retry]').click();await p.locator('tbody').waitFor();
   await p.evaluate(()=>{HunaAdmin.simulateFailure=true;HunaAdmin.render();});await p.locator('[data-action=retry]').waitFor();await p.locator('[data-action=retry]').click();await p.locator('tbody').waitFor();
  });
  await test('Conditional field groups apply to product forms',async()=>{
   await go('products/product-3/edit');assert(await p.locator('[data-field=custom_jewelry-anchor]').isHidden());await p.locator('[name=kind]').selectOption('Trang sức');assert(await p.locator('[data-field=custom_jewelry-anchor]').isVisible());await p.locator('[name=custom_jewelry-anchor]').selectOption('Tai');
   await p.locator('[name=category]').selectOption('cat-necklace');await p.locator('#record-form [type=submit]').click();await p.waitForURL('**#/products/product-3');assert((await p.locator('dl').textContent()).includes('Tai'));await seed();
  });
  await test('Clothing/jewelry config, independent upload/camera, disabled state and persistence',async()=>{
   await go('tryon-config');await p.locator('[name=clothing-upload]').uncheck();await p.locator('[name=clothing-camera]').uncheck();await p.locator('#config-form [type=submit]').click();await p.locator('#config-feedback').filter({hasText:'ít nhất một'}).waitFor();
   await p.locator('[name=clothing-camera]').check();await p.locator('[name=jewelry-upload]').check();await p.locator('[name=jewelry-camera]').uncheck();await p.locator('#config-form [type=submit]').click();await p.locator('#admin-toast').filter({hasText:'Đã lưu cấu hình'}).waitFor();await p.reload();await p.locator('#config-form').waitFor();assert(await p.locator('[name=clothing-camera]').isChecked());assert(!(await p.locator('[name=clothing-upload]').isChecked()));assert(await p.locator('[name=jewelry-upload]').isChecked());assert(!(await p.locator('[name=jewelry-camera]').isChecked()));await p.locator('[name=jewelry-enabled]').uncheck();assert(await p.locator('[name=jewelry-camera]').isDisabled());
  });
  await test('Taxonomy cycle/relation protection, variation, stock, order transition validation',async()=>{
   const checks=await p.evaluate(async()=>{
    const A=HunaAdmin,s=await A.service.snapshot(),cases=[];
    const bad=(entity,row,key)=>cases.push({entity,key,passed:!!A.service.validate(entity,row,s)[key]});
    bad('categories',{...s.categories[0],parent:'cat-dress'},'parent');bad('variations',{...s.variations[0],value:'XXXL'},'value');bad('inventory',{...s.inventory[0],reserved:99},'reserved');bad('orders',{...s.orders[0],status:'Hoàn thành'},'status');bad('tryon-assets',{...s['tryon-assets'][0],assetType:'3D Anchor'},'assetType');
    try{await A.service.remove('products',['product-1']);cases.push({entity:'delete relation',passed:false});}catch(e){cases.push({entity:'delete relation',passed:/tham chiếu/.test(e.message)});}return cases;
   });assert(checks.every(c=>c.passed),JSON.stringify(checks));
  });
  await test('Try-On asset conditional anchor and local image preview',async()=>{
   await go('tryon-assets/new');assert(await p.locator('[data-field=anchor]').isHidden());await p.locator('[name=kind]').selectOption('Trang sức');assert(await p.locator('[data-field=anchor]').isVisible());await p.locator('[name=file]').setInputFiles({name:'sample.png',mimeType:'image/png',buffer:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jZk0AAAAASUVORK5CYII=','base64')});assert(await p.locator('#asset-preview img').count()===1);await p.locator('[name=file]').setInputFiles({name:'invalid.txt',mimeType:'text/plain',buffer:Buffer.from('invalid')});await p.locator('#admin-toast').filter({hasText:'Chọn ảnh PNG/JPG/WebP'}).waitFor();
  });
  await test('Inventory adjustment synchronizes variation and product stock',async()=>{
   await go('inventory/inv-1/edit');await p.locator('[name=quantity]').fill('15');await p.locator('[name=reason]').fill('CMS stock adjustment');await p.locator('#record-form [type=submit]').click();await p.waitForURL('**#/inventory/inv-1');const values=await p.evaluate(async()=>{const s=await HunaAdmin.service.snapshot();return [s.inventory[0].quantity,s.variations[0].stock,s.products[0].stock];});assert.deepEqual(values,[15,15,15]);await seed();
  });
  await test('Analytics filters, date validation and anonymous data',async()=>{
   await go('analytics');await p.locator('#analytics-kind').selectOption('Trang sức');assert((await p.locator('#analytics-result tbody').textContent()).includes('Trang sức'));assert(!(await p.locator('#analytics-result tbody').textContent()).includes('Trang phục'));
   await p.locator('#analytics-from').fill('2026-12-15');await p.locator('#analytics-to').fill('2026-12-01');await p.getByText('Khoảng ngày không hợp lệ.',{exact:true}).waitFor();await p.locator('#analytics-from').fill('2026-12-01');await p.locator('#analytics-to').fill('2026-12-14');assert(await p.locator('#analytics-result tbody tr').count()>0);
  });
  await test('Notifications, profile, sidebar collapse, dialog focus and Escape',async()=>{
   await go('dashboard');await p.locator('[data-action=notifications]').click();assert(await p.locator('#admin-dialog').isVisible());await p.keyboard.press('Escape');assert(!(await p.locator('#admin-dialog').isVisible()));await p.locator('[data-action=sidebar]').click();assert(await p.locator('#admin-sidebar').evaluate(el=>el.classList.contains('collapsed')));await p.locator('[data-action=sidebar]').click();await p.locator('[data-action=profile]').click();assert(await p.locator('#admin-profile-menu').isVisible());await p.keyboard.press('Escape');assert(await p.locator('#admin-profile-menu').isHidden());
  });
  for(const width of [1440,768,390])await test('Responsive all routes '+width,async()=>{
   await p.setViewportSize({width,height:1000});for(const r of screens){await go(r);const overflow=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);assert(!overflow,r+' horizontal page overflow');}
   for(const r of ['products/new','fields/new','orders/order-1/edit','tryon-assets/new','inventory/inv-1/edit']){await go(r);assert(!(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1)),r+' form overflow');}for(const r of ['dashboard','products','orders','tryon','tryon-config']){await go(r);await p.screenshot({path:out+'/'+r+'-'+width+'.png',fullPage:true});}
   if(width<1024){await p.locator('[data-action=sidebar]').click();assert(await p.locator('#admin-sidebar').evaluate(el=>el.classList.contains('open')));await p.locator('[data-nav-group=products] > summary').click();await p.locator('#admin-sidebar a[href="#/products"]').click();await p.locator('#list-search').waitFor();assert(await p.locator('#admin-backdrop').isHidden());}
  });
  await test('Admin/storefront storage isolation and no credentials persisted',async()=>{
   await p.evaluate(()=>localStorage.setItem('huna_proto_state_v1','{"cmsIsolationMarker":true}'));await seed();assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('huna_proto_state_v1')).cmsIsolationMarker),true);assert.equal(await p.evaluate(pw=>localStorage.getItem('huna_admin_phase01_v1').includes(pw),auth.password),false);
  });
  await test('XSS escaping in Admin records',async()=>{
   await p.evaluate(async()=>{await HunaAdmin.service.save('promotions',{name:'<img src=x onerror="window.cmsXss=true">',code:'XSSCHECK',discount:5,status:'Đang hoạt động'});});await go('promotions');assert.equal(await p.locator('tbody img').count(),0);assert.equal(await p.evaluate(()=>window.cmsXss),undefined);
  });
  await test('CRUD adapter roundtrip for every business entity',async()=>{
   const report=await p.evaluate(async()=>{const A=HunaAdmin,rows=[];await A.service.reset();for(const [key,schema] of Object.entries(A.schemas)){try{const source=JSON.parse(JSON.stringify(A.seed[key][0]));if(schema.noCreate){source.note='CMS order note';await A.service.save(key,source);rows.push({key,pass:true});continue;}delete source.id;if(key==='variations')source.value='S';source.name='CMS adapter '+key;for(const f of ['slug','sku','code'])if(source[f])source[f]='cms-test-'+key;const created=await A.service.save(key,source);created.name+=' edited';const saved=await A.service.save(key,created);if(saved.name!==created.name)throw Error('Edit mismatch');if(!schema.noDelete)await A.service.remove(key,[created.id]);rows.push({key,pass:true});}catch(e){rows.push({key,pass:false,error:e.message,fields:e.fields});}}await A.service.reset();return rows;});assert(report.every(r=>r.pass),JSON.stringify(report));
  });
  await test('Corrupt Admin storage shows recovery state and reset restores data',async()=>{
   await p.evaluate(()=>localStorage.setItem('huna_admin_phase01_v1','broken-json'));await p.reload();await go('products');await p.getByText('Dữ liệu Admin không hợp lệ.',{exact:false}).waitFor();await p.locator('[data-action=profile]').click();await p.locator('[data-action=reset]').click();await p.locator('[data-dialog-confirm]').click();await p.locator('#list-search').waitFor();
  });
  await test('Unknown route, missing entity, forgot password and logout',async()=>{
   await go('unknown');assert((await p.locator('h1').textContent()).includes('Không tìm thấy'));await go('products/no-such-id');assert((await p.locator('main').textContent()).includes('Không tìm thấy dữ liệu'));await go('dashboard');
   allowExpectedAuth401=true;
   await p.locator('[data-action=profile]').click();await p.locator('[data-action=logout]').click();await p.locator('[data-dialog-confirm]').click();await p.waitForURL('**#/login');
   await go('products');await p.waitForURL('**#/login');
   await go('forgot-password');assert.equal(await p.locator('#forgot-heading').textContent(), 'Quên mật khẩu quản trị');assert(await p.locator('#forgot-form').isVisible());
   allowExpectedAuth401=false;
  });
  await test('Browser runtime and Admin assets',async()=>{assert.deepEqual(errors,[]);assert.deepEqual(consoleErrors,[]);assert.deepEqual(responses,[]);});
  fs.writeFileSync('tests/cms/results.json',JSON.stringify({date:new Date().toISOString().slice(0,10),browser:'Google Chrome / Playwright',results,errors,consoleErrors,responses},null,2)+'\n');
  process.exitCode=results.some(r=>r.status==='FAIL')?1:0;
 }finally{
  await b.close();
  await auth.close();
 }
})().catch(e=>{console.error(e);process.exit(1)});
