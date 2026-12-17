/* Chụp bằng chứng trước/tham chiếu/sau có thể tái lập trên máy chủ xác thực chính thức của dự án. */
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { chromium } = require('../runtime.cjs').playwright;
const { startAdminAuthContext, loginAdmin } = require('./auth-helper.cjs');
const screens = require('./phase29-screens.json');
const phase = process.argv[2] || 'after';
assert(['before', 'reference', 'after'].includes(phase));
const root = path.resolve(__dirname, '../..');
const out = path.join(root, 'workspace/artifacts/phase-02.9-admin-ui', phase);
if (phase === 'before' && !process.env.HUNA_PHASE29_BASELINE_DIR && fs.existsSync(path.join(out,'results.json'))) {
 console.log('Preserving recorded before evidence. Set HUNA_PHASE29_BASELINE_DIR to reproduce from the original admin/ source.');
 process.exit(0);
}
fs.mkdirSync(out, { recursive: true });
(async () => {
 const auth = await startAdminAuthContext();
 let browser, cleanup;
 try {
  browser = await chromium.launch({channel:'chrome',headless:true});
  const context = await browser.newContext({ viewport:{width:1440,height:1024} });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push({ screen:page.url(),error:e.message }));
  page.on('console', m => {
   if(m.type()==='error' && !m.text().includes('401') && !m.text().includes('ERR_BLOCKED_BY_CLIENT')) errors.push({screen:page.url(),error:m.text()});
  });
  if(phase==='before') cleanup = await require('./phase29-baseline.cjs').interceptOriginalAdmin(page, root);
  if(phase==='reference') {
   await page.route('https://cdn.tailwindcss.com**', r => r.fulfill({ contentType:'text/javascript',body:fs.readFileSync(path.join(root,'shared/vendor/js/5bff49eb5fe8201e.js')) }));
   const fonts = fs.readFileSync(path.join(root,'admin/css/base/tokens.css'),'utf8').split(':root')[0].replaceAll('../../../fonts/', auth.base+'assets/fonts/');
   const symbols = fs.readFileSync(path.join(root,'shared/vendor/css/92b7bd48bb54cf80.css'),'utf8').replaceAll('../../fonts/',auth.base+'assets/fonts/');
   await page.route('https://fonts.googleapis.com/**', r => r.fulfill({contentType:'text/css',body:fonts+symbols}));
   await page.route('**/__stitch__/**', r => {
    const relative = new URL(r.request().url()).pathname.split('/__stitch__/')[1];
    const entry = screens.find(s=>s.reference.endsWith(relative));
    if(!entry) return r.abort();
    // Tôn trọng quyết định đổi sang font Quicksand đã duyệt; giữ nguyên tệp export gốc.
    const body = fs.readFileSync(path.join(root,entry.reference),'utf8').replaceAll('Be Vietnam Pro','Quicksand');
    return r.fulfill({contentType:'text/html',body});
   });
  }
  // Ghi nhận các ảnh Google host ngoài không truy cập được; không tự thay thế bằng ảnh khác.
  await page.route('https://lh3.googleusercontent.com/**', r => r.fulfill({status:200,contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/>'}));
  await loginAdmin(page,auth.base,auth.email,auth.password);
  const results = [];
  for(const screen of screens) {
   await page.setViewportSize(screen.viewport);
   if(phase==='before') cleanup = await require('./phase29-baseline.cjs').interceptOriginalAdmin(page, root);
  if(phase==='reference') {
    await page.goto(auth.base+'__stitch__/'+screen.reference.split('stitch-admin-reference/')[1]);
    await page.waitForFunction(()=>document.querySelector('style')?.textContent && [...document.querySelectorAll('style')].some(s=>s.textContent.includes('--tw-')));
   } else {
    await page.goto(auth.base+'admin/#/'+screen.route);
    await page.waitForFunction(route => {
     if(window.HunaAdmin?.route !== route) return false;
     if(route==='login') return !!document.querySelector('#login-form');
     if(route==='forgot-password') return !!document.querySelector('#forgot-main');
     return !!document.querySelector('#admin-main[aria-busy=false] h1');
    }, screen.route.split('/')[0]);
   }
   await page.evaluate(()=>document.fonts.ready);
   await page.screenshot({path:path.join(out,screen.id+'.png'),fullPage:true});
   const metrics = await page.evaluate(()=>{
    const main=document.querySelector('#admin-main, main');
    const box = el => {if(!el)return null; const r=el.getBoundingClientRect(),s=getComputedStyle(el);return {x:r.x,y:r.y,width:r.width,height:r.height,font:s.fontFamily,size:s.fontSize,weight:s.fontWeight,lineHeight:s.lineHeight,background:s.backgroundColor,radius:s.borderRadius,padding:s.padding};};
    return {sidebar:box(document.querySelector('#admin-sidebar')),main:box(main),heading:box(document.querySelector('h1')),headings:[...document.querySelectorAll('main h1,main h2,main h3')].map(e=>e.textContent.trim()),overflow:document.documentElement.scrollWidth>innerWidth+1,missingImages:[...document.images].filter(i=>!i.complete||!i.naturalWidth).map(i=>i.getAttribute('src'))};
   });
   results.push({...screen,screenshot:path.relative(root,path.join(out,screen.id+'.png')),metrics});
   console.log(phase, screen.id);
  }
  fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({phase,results,errors},null,2)+'\n');
  if (errors.length || results.some(result => result.metrics.overflow)) process.exitCode = 1;
 } finally { await browser?.close();await auth.close();cleanup?.(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
