const { chromium } = require('./runtime.cjs').playwright;
const fs = require('fs');
const BASE = (process.env.HUNA_BASE_URL || 'http://127.0.0.1:4175/').replace(/\/?$/, '/');
(async () => {
 const browser = await chromium.launch({channel:'chrome', headless:true});
 const context = await browser.newContext({viewport:{width:1440,height:1000}});
 await context.route('https://lh3.googleusercontent.com/**',r=>r.abort());
 const page = await context.newPage();
 const report=[]; let errors=[];
 page.on('pageerror', e => errors.push(e.message));
 const paths=[...new Set(Object.values(JSON.parse(fs.readFileSync('routes.json')).screens || {}).filter(x=>x.startsWith('pages/')))];
 paths.push(...fs.readdirSync('design-system').filter(x=>x.endsWith('.html')).map(x=>'design-system/'+x));
 for (const file of paths) {
  errors=[];
  await page.goto(BASE+file,{waitUntil:'load'});
  await page.waitForTimeout(150);
  const data=await page.evaluate(() => ({
    title:document.title,
    badAnchors:[...document.querySelectorAll('a[href^="#"]')].map(a=>a.getAttribute('href')).filter(h=>h.length>1 && !document.getElementById(h.slice(1))),
    links:[...document.querySelectorAll('[href],[src],form[action]')].flatMap(a=>['href','src','action'].map(k=>a.getAttribute(k)).filter(Boolean)).filter(v=> !/^(#|https?:|data:|tel:|mailto:|javascript:)/.test(v)),
    brokenImages:[...document.images].filter(i=>i.complete && !i.naturalWidth).map(i=>i.getAttribute('src'))
  }));
  const missing = data.links.filter(v=>{const ref=v.split(/[?#]/)[0];return !fs.existsSync(ref.startsWith('/')?require('path').resolve('dist',ref.slice(1)):require('path').resolve('dist',require('path').dirname(file),ref));});
  report.push({file,errors:[...errors],missing,badAnchors:data.badAnchors,unavailableOriginalImages:data.brokenImages,assetPolicy:'Original Google image requests blocked: verified sign-in redirects; no substituted images'});
  console.log(file, errors.length ? 'ERROR '+errors.join('; ') : 'OK', missing.length ? 'MISSING '+missing.join(', '):'');
 }
 fs.writeFileSync('tests/crawl-results.json',JSON.stringify(report,null,2));
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
