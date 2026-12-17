/* Giữ khả năng tái lập ảnh chụp trước khi sửa mà không cần hoàn tác các tệp đang làm việc. */
const fs = require('node:fs');
const path = require('node:path');
async function interceptOriginalAdmin(page, root) {
  const original = process.env.HUNA_PHASE29_BASELINE_DIR;
  if (!original || !fs.existsSync(path.join(original,'html/index.html'))) throw Error('Set HUNA_PHASE29_BASELINE_DIR to the preserved pre-audit admin/ source. Existing before screenshots are kept unchanged.');
  await page.route('**/*', async route => {
    const pathname = new URL(route.request().url()).pathname;
    const maps = [
      ['/assets/js/admin/', 'js/', 'text/javascript'],
      ['/assets/css/admin/', 'css/', 'text/css'],
      ['/assets/admin/templates/', 'html/', 'text/html'],
      ['/assets/admin/components/', 'components/', 'text/html']
    ];
    for (const [prefix, directory, contentType] of maps) {
      if (pathname.startsWith(prefix)) return route.fulfill({contentType,body:fs.readFileSync(path.join(original,directory,pathname.slice(prefix.length)))});
    }
    if (pathname === '/admin/') return route.fulfill({contentType:'text/html',body:fs.readFileSync(path.join(original,'html/index.html'),'utf8').replaceAll('../../assets/','../assets/')});
    await route.continue();
  });
  return () => {};
}
module.exports = {interceptOriginalAdmin};
