// Không dùng ngữ cảnh tài khoản hay cookie: giải mã byte ảnh cục bộ trong trình duyệt cô lập.
const fs=require('fs');const {chromium}=require('../tests/runtime.cjs').playwright;
(async()=>{
 const plan=JSON.parse(fs.readFileSync(process.argv[2]));const browser=await chromium.launch({channel:'chrome'});
 try {
  const page=await browser.newPage();const results={};
  for(const item of plan){
   const data='data:'+item.mime+';base64,'+fs.readFileSync(item.source).toString('base64');
   results[item.image_id]=await page.evaluate(async src=>{
    const img=new Image();document.body.replaceChildren(img);img.src=src;
    try {await Promise.race([img.decode(),new Promise((_,reject)=>setTimeout(()=>reject(Error('timeout')),10000))]);return {loaded:img.naturalWidth>0 && img.naturalHeight>0 && img.getBoundingClientRect().width>0,naturalWidth:img.naturalWidth,naturalHeight:img.naturalHeight,renderedWidth:img.getBoundingClientRect().width,renderedHeight:img.getBoundingClientRect().height,verification:'Chromium decode and render of exact supplied bytes; site URL still requires verification'};}
    catch(e){return {loaded:false,error:e.message}}
   },data);
  }
  process.stdout.write(JSON.stringify(results));
 } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
