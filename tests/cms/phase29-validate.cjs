/* Chạy các bộ kiểm tra hiện có của dự án và lưu lại nhật ký kiểm toán theo từng lệnh. */
const fs = require('node:fs');
const path = require('node:path');
const {spawn} = require('node:child_process');
const {startAdminAuthContext} = require('./auth-helper.cjs');
const out = path.resolve(__dirname,'../../workspace/artifacts/phase-02.9-admin-ui');
fs.mkdirSync(out,{recursive:true});
const group = process.argv[2] || 'admin';
const commands = group === 'website' ? [
 ['website-regression','npm',['test']],
 ['website-visual','npm',['run','test:visual']]
] : [
 ['build','npm',['run','build']],
 ['static-check','node',['tests/cms/static-check.cjs']],
 ['admin-ui','node',['tests/cms/admin-ui.cjs']],
 ['phase02-screens','node',['tests/cms/phase02-screens.cjs']],
 ['integration-ui','node',['tests/cms/integration-ui.cjs']],
 ['logout-confirmation','node',['tests/cms/logout-confirmation.cjs']],
 ['ui-contracts','node',['tests/cms/phase29-ui-contracts.cjs']],
 ['url-standardization','node',['tests/cms/url-standardization.cjs']]
];
(async()=>{
 let auth;const results=[];
 try {
  if(group==='website')auth=await startAdminAuthContext();
  for(const [name,command,args]of commands){
   const start=Date.now();
   console.log('RUN',name);
   const log=fs.openSync(path.join(out,name+'.log'),'w');
   const code=await new Promise((resolve,reject)=>{
    const child=spawn(command,args,{cwd:path.resolve(__dirname,'../..'),env:{...process.env,...(auth?{HUNA_BASE_URL:auth.base}:{})},stdio:['ignore',log,log]});
    child.on('error',reject);child.on('exit',resolve);
   }).finally(()=>fs.closeSync(log));
   results.push({name,command:[command,...args].join(' '),exitCode:code,seconds:Math.round((Date.now()-start)/1000),log:name+'.log'});
   fs.writeFileSync(path.join(out,'validation-'+group+'.json'),JSON.stringify({group,results},null,2)+'\n');
   console.log(code===0?'PASS':'FAIL',name);
   if(code!==0)process.exitCode=1;
  }
 }finally{await auth?.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
