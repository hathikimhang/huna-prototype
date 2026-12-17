require('child_process').execFileSync('python3',['tools/prepare_baseline.py']);
const fs=require('fs');const {PNG}=require(require('./runtime.cjs').resolve('pngjs'));
const {chromium}=require('./runtime.cjs').playwright;
(async()=>{
 const {default:pixelmatch}=await import(require('./runtime.cjs').resolve('pixelmatch'));
 const BASE=(process.env.HUNA_BASE_URL||'http://127.0.0.1:4175/').replace(/\/?$/,'/');
 const browser=await chromium.launch({channel:'chrome'});const results=[];
 const vendor=JSON.parse(fs.readFileSync('shared/assets/vendor-manifest.json'));
 const frames=['pages/01-home-brand/home.html','pages/01-home-brand/about.html','pages/03-virtual-tryon/try-on-clothing.html','pages/07-blog-support/shopping-policy.html','design-system/typography-quicksand.html'];
 fs.mkdirSync('tests/screenshots',{recursive:true});
 for(const frame of frames){
  const shot=frame.split('/').pop().replace(/\.html$/,'');
  const captures=[];
  for(const original of [true,false]){
   const ctx=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
   await ctx.route('https://lh3.googleusercontent.com/**',r=>r.abort());
   for(const asset of vendor){
    await ctx.route(asset.source,r=>{
     let body=fs.readFileSync(require('path').join('dist',asset.local),'utf8');
     if(asset.local.endsWith('.css'))body=body.replaceAll('url(../../fonts/',`url(${BASE}assets/fonts/`);
     return r.fulfill({body,contentType:asset.local.endsWith('.css')?'text/css':'text/javascript'});
    });
   }
   const p=await ctx.newPage();await p.goto(BASE+(original?'tests/baseline/':'')+frame);
   await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(400);
   const buffer=await p.screenshot({path:'tests/screenshots/'+shot+(original?'-before':'-after')+'.png',animations:'disabled'});
   captures.push(PNG.sync.read(buffer));await ctx.close();
  }
  const [a,b]=captures;const diff=new PNG({width:a.width,height:a.height});
  const pixels=pixelmatch(a.data,b.data,diff.data,a.width,a.height,{threshold:0.1});
  fs.writeFileSync('tests/screenshots/'+shot+'-diff.png',PNG.sync.write(diff));
  results.push({frame,pixelsChanged:pixels,totalPixels:a.width*a.height,percent:100*pixels/(a.width*a.height),scope:'1440x1000 viewport; unavailable original Google images blocked in both captures'});
  console.log(frame,pixels,'pixels changed');
 }
 fs.writeFileSync('tests/visual-results.json',JSON.stringify(results,null,2));await browser.close();fs.rmSync('tests/baseline',{recursive:true,force:true});
})().catch(e=>{console.error(e);process.exit(1)});
