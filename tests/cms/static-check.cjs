const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');
const root=path.resolve(__dirname,'../..'),dist=path.join(root,'dist'),report={scripts:[],assets:[],buildEntry:false};
for(const dir of ['admin/js','admin/components']){
 for(const name of fs.readdirSync(path.join(root,dir))){if(!name.endsWith('.js'))continue;new vm.Script(fs.readFileSync(path.join(root,dir,name),'utf8'),{filename:`${dir}/${name}`});report.scripts.push(`${dir}/${name}`);}
}
for(const file of ['pages/09-admin/index.html','assets/css/admin/admin.css']){
 const content=fs.readFileSync(path.join(dist,file),'utf8');
 const refs=file.endsWith('.html')?[...content.matchAll(/(?:src|href)="([^"#]+)"/g)].map(m=>m[1]):[...content.matchAll(/url\(['"]?([^'"\)]+)['"]?\)/g)].map(m=>m[1]);
 for(const ref of refs){if(/^(?:data:|https?:)/.test(ref))continue;const target=path.resolve(dist,path.dirname(file),ref);assert(fs.existsSync(target),file+': missing '+ref);report.assets.push(path.relative(dist,target));}
}
assert(fs.existsSync(path.join(dist,'pages/09-admin/index.html')));report.buildEntry=true;
assert(fs.existsSync(path.join(root,'admin/html/index.html')));
assert(fs.existsSync(path.join(root,'admin/css/admin.css')));
const routes=JSON.parse(fs.readFileSync(path.join(root,'routes.json'))).admin;report.routeCount=Object.keys(routes.screens).length;
assert(report.routeCount>=23,'Expected at least 23 Admin routes');
fs.mkdirSync(path.join(root,'workspace/artifacts/cms-phase-01'),{recursive:true});
fs.writeFileSync(path.join(root,'workspace/artifacts/cms-phase-01/admin-static-check.json'),JSON.stringify(report,null,2)+'\n');
console.log('PASS',report.scripts.length,'Admin scripts;',report.assets.length,'asset references;',report.routeCount,'Admin routes; build assets.');
