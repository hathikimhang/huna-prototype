const fs = require('fs'), vm = require('vm'), path = require('path');
let scripts = 0, missing = [];
const root = path.resolve(__dirname, '..');
const dist = path.join(root, 'dist');

function walk(dir, ext, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, ext, out);
    else if (entry.name.endsWith(ext)) out.push(full);
  }
  return out;
}

// 1. Kiểm tra tài nguyên và liên kết HTML đã build trong dist/
const distHtml = [
  path.join(dist, 'index.html'),
  path.join(dist, 'admin/index.html'),
  ...walk(path.join(dist, 'pages'), '.html'),
  ...walk(path.join(dist, 'design-system'), '.html'),
].filter(f => fs.existsSync(f));

for (const file of distHtml) {
  const html = fs.readFileSync(file, 'utf8');
  for (const m of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)) {
    if (/\bsrc=/.test(m[1]) || !m[2].trim()) continue;
    new vm.Script(m[2], { filename: path.relative(root, file) });
    scripts++;
  }
  for (const m of html.matchAll(/(?:href|src|action)="([^"?#]+)(?:[?#][^"]*)?"/g)) {
    if (m[1].includes('${')) continue;
    if (/^(https?:|data:|tel:|mailto:|javascript:|\/\/)/.test(m[1])) continue;
    const target = m[1].startsWith('/')
      ? path.resolve(dist, m[1].slice(1))
      : path.resolve(path.dirname(file), m[1]);
    if (!fs.existsSync(target)) missing.push({ file: path.relative(root, file), url: m[1] });
  }
}

// 2. Kiểm tra cú pháp toàn bộ tệp JavaScript nguồn trong website/, admin/, shared/vendor/
const jsDirs = [
  'website/js',
  'website/components',
  'admin/js',
  'admin/components',
  'shared/vendor/js',
];
for (const dir of jsDirs) {
  for (const file of walk(path.join(root, dir), '.js')) {
    new vm.Script(fs.readFileSync(file, 'utf8'), { filename: path.relative(root, file) });
    scripts++;
  }
}

console.log(JSON.stringify({ scripts, missing }, null, 2));
if (missing.length) process.exitCode = 1;
