/* Compare pre-Phase-03 (before/) vs post-Phase-03 (after/) Website screenshots via pixelmatch */
const fs = require('fs'), path = require('path');
const { resolve } = require('../../../tests/runtime.cjs');
const { PNG } = require(resolve('pngjs'));
const pm = require(resolve('pixelmatch'));
const pixelmatch = pm.default || pm;

const beforeDir = path.resolve(__dirname, 'before');
const afterDir = path.resolve(__dirname, 'after');
const diffDir = path.resolve(__dirname, 'diff');
fs.mkdirSync(diffDir, { recursive: true });

const files = fs.readdirSync(beforeDir).filter(f => f.endsWith('.png')).sort();
const results = [];

for (const file of files) {
  const bPath = path.join(beforeDir, file);
  const aPath = path.join(afterDir, file);
  if (!fs.existsSync(aPath)) {
    results.push({ file, status: 'MISSING_AFTER' });
    continue;
  }
  const img1 = PNG.sync.read(fs.readFileSync(bPath));
  const img2 = PNG.sync.read(fs.readFileSync(aPath));
  if (img1.width !== img2.width || img1.height !== img2.height) {
    results.push({ file, status: 'SIZE_MISMATCH', before: `${img1.width}x${img1.height}`, after: `${img2.width}x${img2.height}` });
    continue;
  }
  const diff = new PNG({ width: img1.width, height: img1.height });
  const mismatched = pixelmatch(img1.data, img2.data, diff.data, img1.width, img1.height, { threshold: 0.1 });
  const total = img1.width * img1.height;
  const pct = Number(((mismatched / total) * 100).toFixed(4));
  if (mismatched > 0) fs.writeFileSync(path.join(diffDir, file), PNG.sync.write(diff));
  results.push({ file, mismatched, pct, status: pct <= 0.1 ? 'PASS' : 'DIFF' });
}

fs.writeFileSync(path.resolve(__dirname, 'visual-diff-report.json'), JSON.stringify({ total: results.length, passed: results.filter(r => r.status === 'PASS').length, results }, null, 2) + '\n');
console.log(JSON.stringify({ total: results.length, passed: results.filter(r => r.status === 'PASS').length, maxPct: Math.max(0, ...results.map(r => r.pct || 0)), diffs: results.filter(r => r.status !== 'PASS') }, null, 2));
