/* Ảnh ghép so sánh thu gọn; giữ nguyên toàn bộ ảnh chụp toàn trang gốc. */
const fs = require('node:fs');
const path = require('node:path');
const {PNG} = require(require('../runtime.cjs').resolve('pngjs'));
const screens = require('./phase29-screens.json');
const directory = 'workspace/artifacts/phase-02.9-admin-ui/comparison-sheets';
fs.mkdirSync(directory,{recursive:true});
const index=[];
for(let batch=0;batch<Math.ceil(screens.length/6);batch++){
 const group=screens.slice(batch*6,batch*6+6);
 const out=new PNG({width:960,height:342*group.length,colorType:2});out.data.fill(255);
 group.forEach((screen,row)=>{
  for(const [column,phase]of ['reference','after'].entries()){
   const src=PNG.sync.read(fs.readFileSync(`workspace/artifacts/phase-02.9-admin-ui/${phase}/${screen.id}.png`));
   for(let y=0;y<Math.min(1024,src.height)/3;y++)for(let x=0;x<480;x++){
    const a=(Math.floor(y*3)*src.width+Math.floor(x*3))*4,b=((row*342+y)*960+column*480+x)*4;
    src.data.copy(out.data,b,a,a+4);
   }
  }
 });
 const file=`comparison-${batch+1}.png`;
 fs.writeFileSync(path.join(directory,file),PNG.sync.write(out));
 index.push({file,rows:group.map(s=>s.id),left:'Stitch + Quicksand',right:'Admin after',crop:'Top 1440 × 1024; scaled to 480 × 342'});
}
fs.writeFileSync(path.join(directory,'index.json'),JSON.stringify(index,null,2)+'\n');
console.log('Generated',index.length,'comparison sheets');
