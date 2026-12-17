/* Run Website Playwright suites against official tools/serve.py and terminate server cleanly */
const { spawn, spawnSync } = require('child_process');
const http = require('http');
const path = require('path');

const root = path.resolve(__dirname, '../../..');
const port = Number(process.env.HUNA_TEST_PORT || 4187);
const baseUrl = `http://127.0.0.1:${port}/`;

function waitReady(retries = 30) {
  return new Promise((resolve, reject) => {
    const attempt = left => {
      const req = http.get(baseUrl, res => { res.resume(); resolve(); });
      req.on('error', () => {
        if (left <= 0) reject(new Error('serve.py failed to start'));
        else setTimeout(() => attempt(left - 1), 200);
      });
    };
    attempt(retries);
  });
}

(async () => {
  const srv = spawn('python3', [path.join(root, 'tools/serve.py'), '--port', String(port)], { stdio: 'ignore' });
  try {
    await waitReady();
    const suites = [
      ['flows', ['tests/flows.cjs']],
      ['components', ['tests/components.cjs']],
      ['edge-cases', ['tests/edge-cases.cjs']],
      ['product-cards', ['tests/product-cards.cjs']],
      ['crawl', ['tests/crawl.cjs']],
      ['after-screenshots', ['workspace/artifacts/phase-03-baseline/capture.cjs', 'after']],
      ['visual-diff', ['workspace/artifacts/phase-03-baseline/compare.cjs']]
    ];
    let failed = 0;
    for (const [label, args] of suites) {
      console.log(`\n=== ${label.toUpperCase()} ===`);
      const res = spawnSync(process.execPath, args, {
        cwd: root,
        env: { ...process.env, HUNA_BASE_URL: baseUrl },
        stdio: 'inherit'
      });
      if (res.status !== 0) {
        console.log(`SUITE FAILED: ${label} (code ${res.status})`);
        failed++;
      }
    }
    process.exitCode = failed ? 1 : 0;
  } finally {
    srv.kill('SIGTERM');
  }
})().catch(e => { console.error(e); process.exit(1); });
