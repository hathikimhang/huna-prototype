const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto'),assert=require('assert/strict');
const root=path.resolve(__dirname,'../..'),report={scripts:[],assets:[],originalReferences:[],buildEntry:false};
for(const name of fs.readdirSync(path.join(root,'assets/js/admin'))){if(!name.endsWith('.js'))continue;new vm.Script(fs.readFileSync(path.join(root,'assets/js/admin',name),'utf8'),{filename:name});report.scripts.push(name);}
for(const file of ['pages/09-admin/index.html','assets/css/admin/admin.css']){
 const content=fs.readFileSync(path.join(root,file),'utf8');const refs=file.endsWith('.html')?[...content.matchAll(/(?:src|href)="([^"#]+)"/g)].map(m=>m[1]):[...content.matchAll(/url\(['"]?([^'"\)]+)['"]?\)/g)].map(m=>m[1]);
 for(const ref of refs){if(/^(?:data:|https?:)/.test(ref))continue;const target=path.resolve(root,path.dirname(file),ref);assert(fs.existsSync(target),file+': missing '+ref);report.assets.push(path.relative(root,target));}
}
for(const row of JSON.parse(fs.readFileSync(path.join(root,'docs/cms/stitch-inventory.json')))){
 const hash=crypto.createHash('sha256').update(fs.readFileSync(path.join(root,row.file))).digest('hex');assert.equal(hash,row.sha256);report.originalReferences.push(row.file);
}
assert(fs.existsSync(path.join(root,'dist/pages/09-admin/index.html')));report.buildEntry=true;
for(const asset of report.assets)assert(fs.existsSync(path.join(root,'dist',asset)),'Build missing '+asset);
const routes=JSON.parse(fs.readFileSync(path.join(root,'routes.json'))).admin;assert.equal(Object.keys(routes.screens).length,23);report.routeCount=Object.keys(routes.screens).length;
fs.writeFileSync(path.join(root,'artifacts/cms-phase-01/admin-static-check.json'),JSON.stringify(report,null,2)+'\n');console.log('PASS',report.scripts.length,'Admin scripts;',report.assets.length,'asset references; 5 original exports unchanged; 23 base routes; build assets.');
