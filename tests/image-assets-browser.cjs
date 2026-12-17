/* Kiểm tra tải ảnh công khai trong phiên Chrome sạch, không dùng đăng nhập hay cookie của người dùng. */
const fs=require('fs');const {chromium}=require('./runtime.cjs').playwright;
const BASE=(process.env.HUNA_BASE_URL||'http://127.0.0.1:4175/').replace(/\/?$/,'/');
(async()=>{
 const mapping=JSON.parse(fs.readFileSync('data/IMAGE_MAPPING.json'));
 const browser=await chromium.launch({channel:'chrome',headless:true});
 const context=await browser.newContext({viewport:{width:1000,height:800}});
 let cursor=0;const results=[];
 async function worker(){
  const page=await context.newPage();
  while(cursor<mapping.assets.length){
   const asset=mapping.assets[cursor++];const responses=[],failures=[];
   const response=r=>{responses.push({url:r.url(),status:r.status(),contentType:r.headers()['content-type']||null})};
   const failed=r=>failures.push({url:r.url(),error:r.failure()?.errorText});
   page.on('response',response);page.on('requestfailed',failed);
   await page.goto('about:blank');
   const result=await page.evaluate(async url=>{
    const img=document.createElement('img');img.alt='Original asset verification';img.style.cssText='max-width:900px;max-height:700px;object-fit:contain';document.body.replaceChildren(img);
    img.src=url;let error=null;
    try {await Promise.race([img.decode(),new Promise((_,reject)=>setTimeout(()=>reject(Error('Image decode timeout (15s)')),15000))])}
    catch(e){error=e.message}
    const box=img.getBoundingClientRect();
    return {loaded:!error && img.complete && img.naturalWidth>0 && img.naturalHeight>0 && box.width>0 && box.height>0,naturalWidth:img.naturalWidth,naturalHeight:img.naturalHeight,complete:img.complete,renderedWidth:box.width,renderedHeight:box.height,error,currentSrc:img.currentSrc};
   },asset.original_url);
   result.checkedAt=new Date().toISOString();result.verification='Real img decode and rendered dimensions in isolated Google Chrome; no request blocking';result.responses=responses;result.requestFailures=failures;
   if(result.loaded){fs.mkdirSync('tests/image-assets-verified',{recursive:true});await page.screenshot({path:'tests/image-assets-verified/'+asset.image_id+'.png'});result.screenshot='tests/image-assets-verified/'+asset.image_id+'.png'}
   if(asset.local_path){
    await page.goto(BASE+asset.local_path);
    result.localFileBrowserVerification=await page.evaluate(()=>{const img=document.images[0];return {loaded:!!img?.complete && img?.naturalWidth>0 && img?.naturalHeight>0 && img.getBoundingClientRect().width>0,naturalWidth:img?.naturalWidth||0,naturalHeight:img?.naturalHeight||0}});
    if (result.localFileBrowserVerification.loaded && asset.applied) {result.originalLoaded=result.loaded;result.loaded=true;result.verifiedLocalURL=BASE+asset.local_path;result.verification='Local HTTP image URL rendered in Chromium';}
   }
   asset.browser=result;results.push({image_id:asset.image_id,original_url:asset.original_url,...result});
   page.off('response',response);page.off('requestfailed',failed);
   console.log(asset.image_id,result.loaded?'LOADED':'UNAVAILABLE',asset.http.classification);
  }
  await page.close();
 }
 try{await Promise.all(Array.from({length:6},worker));fs.writeFileSync('data/IMAGE_MAPPING.json',JSON.stringify(mapping,null,2)+'\n');fs.writeFileSync('tests/image-assets-browser-results.json',JSON.stringify(results,null,2)+'\n')}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
