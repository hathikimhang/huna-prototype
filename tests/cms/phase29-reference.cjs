const fs = require('node:fs');
const path = require('node:path');
async function prepareStitchReference(page, root, base, screens) {
 await page.route('https://cdn.tailwindcss.com**', r => r.fulfill({contentType:'text/javascript',body:fs.readFileSync(path.join(root,'shared/vendor/js/5bff49eb5fe8201e.js'))}));
 const fonts=fs.readFileSync(path.join(root,'admin/css/base/tokens.css'),'utf8').split(':root')[0].replaceAll('../../../fonts/',base+'assets/fonts/');
 const symbols=fs.readFileSync(path.join(root,'shared/vendor/css/92b7bd48bb54cf80.css'),'utf8').replaceAll('../../fonts/',base+'assets/fonts/');
 await page.route('https://fonts.googleapis.com/**',r=>r.fulfill({contentType:'text/css',body:fonts+symbols}));
 await page.route('**/__stitch__/**',r=>{
  const relative=new URL(r.request().url()).pathname.split('/__stitch__/')[1];
  const entry=screens.find(s=>s.reference.endsWith(relative));
  if(!entry)return r.abort();
  return r.fulfill({contentType:'text/html',body:fs.readFileSync(path.join(root,entry.reference),'utf8').replaceAll('Be Vietnam Pro','Quicksand')});
 });
 await page.route('https://lh3.googleusercontent.com/**',r=>r.fulfill({status:200,contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/>'}));
}
module.exports={prepareStitchReference};
