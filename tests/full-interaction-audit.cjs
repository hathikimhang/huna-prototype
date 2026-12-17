const fs=require('fs'),{chromium}=require('./runtime.cjs').playwright;
(async()=>{const b=await chromium.launch({channel:'chrome'});const results=[];
const files=fs.readdirSync('dist/pages',{recursive:true}).filter(f=>f.endsWith('.html')).map(f=>'pages/'+f);
for(const file of files){const ctx=await b.newContext();await ctx.route('https://lh3.googleusercontent.com/**',r=>r.abort());const p=await ctx.newPage();let errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto('http://127.0.0.1:4175/'+file);await p.waitForTimeout(100);
const controls=await p.locator('a,button,input,select,textarea,[role="tab"],[role="button"]').evaluateAll(es=>es.map((e,i)=>({index:i,tag:e.tagName,text:(e.innerText||e.getAttribute('aria-label')||e.id||e.name||'').trim().slice(0,140),href:e.getAttribute('href'),disabled:e.disabled||false,visible:!!e.getClientRects().length,review:e.getAttribute('data-huna-unavailable')})));
results.push({file,controls,errors});await ctx.close()}
fs.writeFileSync('tests/full-interaction-inventory.json',JSON.stringify(results,null,2));await b.close();console.log('Screens',results.length,'controls',results.reduce((n,r)=>n+r.controls.length,0));})().catch(e=>{console.error(e);process.exit(1)});
