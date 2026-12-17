const fs=require('fs'), vm=require('vm'), path=require('path');let scripts=0,missing=[];
const htmlFiles=[...require('child_process').execFileSync('find',['pages','design-system','archive','-name','*.html'],{encoding:'utf8'}).trim().split('\n').filter(Boolean)];
for(const file of htmlFiles){
 const html=fs.readFileSync(file,'utf8');
 for(const m of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)){
  if(/\bsrc=/.test(m[1])||!m[2].trim())continue;new vm.Script(m[2],{filename:file});scripts++;
 }
 for(const m of html.matchAll(/(?:href|src|action)="([^"?#]+)(?:[?#][^"]*)?"/g)){
  if(m[1].includes('${'))continue;
  if(/^(https?:|data:|tel:|mailto:|javascript:|\/\/)/.test(m[1]))continue;
  const target=m[1].startsWith('/')?path.resolve('.',m[1].slice(1)):path.resolve(path.dirname(file),m[1]);
  if(!fs.existsSync(target))missing.push({file,url:m[1]});
 }
}
for(const file of require('child_process').execFileSync('find',['assets/js','-type','f','-name','*.js'],{encoding:'utf8'}).trim().split('\n').filter(Boolean)){new vm.Script(fs.readFileSync(file,'utf8'),{filename:file});scripts++}
console.log(JSON.stringify({scripts,missing},null,2));if(missing.length)process.exitCode=1;
