const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert/strict');
const root = path.resolve(__dirname, '../..'), dist = path.join(root, 'dist');
const report = { scripts: [], templates: [], assets: [], buildEntry: false };

function walk(dir, ext, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, ext, out);
    else if (entry.name.endsWith(ext)) out.push(full);
  }
  return out;
}

// 1. Kiểm tra cú pháp đệ quy toàn bộ tệp JavaScript của Admin
for (const dir of ['admin/js', 'admin/components']) {
  for (const file of walk(path.join(root, dir), '.js')) {
    const rel = path.relative(root, file);
    new vm.Script(fs.readFileSync(file, 'utf8'), { filename: rel });
    report.scripts.push(rel);
  }
}

// 2. Xác minh toàn bộ template và component HTML Admin không chứa CSS inline, thẻ <style> hay <script> nội tuyến
const adminHtmlFiles = [
  ...walk(path.join(root, 'admin/html'), '.html'),
  ...walk(path.join(root, 'admin/components'), '.html')
];
for (const file of adminHtmlFiles) {
  const rel = path.relative(root, file);
  const content = fs.readFileSync(file, 'utf8');
  assert(!/<style[\s>]/i.test(content), rel + ': contains internal <style>');
  assert(!/\sstyle\s*=/i.test(content), rel + ': contains inline style=');
  if (rel !== 'admin/html/index.html') {
    assert(!/<script[\s>]/i.test(content), rel + ': contains <script> inside template');
    assert(!/\son[a-z]+\s*=/i.test(content), rel + ': contains inline event handler');
    assert(!/href\s*=\s*["']#["']/i.test(content), rel + ': contains dead href="#"');
  } else {
    assert(!/5bff49eb5fe8201e\.js/.test(content), rel + ': must not load Tailwind runtime CDN in Admin');
    assert(!/<script(?![^>]*\bsrc=)[^>]*>[\s\S]*?<\/script>/i.test(content), rel + ': contains inline <script>');
  }
  report.templates.push(rel);
}

// 3. Xác minh các tham chiếu tài nguyên HTML và CSS đã build trong dist/
const checkFiles = [
  'admin/index.html',
  'pages/09-admin/index.html',
  ...walk(path.join(dist, 'assets/css/admin'), '.css').map(f => path.relative(dist, f))
];
for (const file of checkFiles) {
  const content = fs.readFileSync(path.join(dist, file), 'utf8');
  const refs = file.endsWith('.html')
    ? [...content.matchAll(/(?:src|href)="([^"#]+)"/g)].map(m => m[1])
    : [...content.matchAll(/url\(['"]?([^'"\)]+)['"]?\)/g)].map(m => m[1]);
  for (const ref of refs) {
    if (/^(?:data:|https?:)/.test(ref)) continue;
    const target = path.resolve(dist, path.dirname(file), ref);
    assert(fs.existsSync(target), file + ': missing ' + ref);
    report.assets.push(path.relative(dist, target));
  }
}

assert(fs.existsSync(path.join(dist, 'pages/09-admin/index.html')));
assert(fs.existsSync(path.join(dist, 'assets/admin/components/sidebar.html')));
assert(fs.existsSync(path.join(dist, 'assets/admin/templates/02-dashboard/dashboard.html')));
report.buildEntry = true;
assert(fs.existsSync(path.join(root, 'admin/html/index.html')));
assert(fs.existsSync(path.join(root, 'admin/css/admin.css')));

const routes = JSON.parse(fs.readFileSync(path.join(root, 'routes.json'))).admin;
report.routeCount = Object.keys(routes.screens).length;
assert(report.routeCount >= 40, 'Expected at least 40 Admin routes');

fs.mkdirSync(path.join(root, 'workspace/artifacts/cms-phase-01'), { recursive: true });
fs.writeFileSync(path.join(root, 'workspace/artifacts/cms-phase-01/admin-static-check.json'), JSON.stringify(report, null, 2) + '\n');
console.log('PASS', report.scripts.length, 'Admin scripts;', report.templates.length, 'HTML templates;', report.assets.length, 'asset references;', report.routeCount, 'Admin routes; build assets.');
