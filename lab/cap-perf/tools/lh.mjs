// Lighthouse 13, mobile preset (4x CPU, slow 4G, simulated).
// node tools/lh.mjs <path> [runs]   (server on 4712)
import lighthouse from 'lighthouse';
import * as chromeLauncher from 'chrome-launcher';

const BASE = process.env.BASE || 'http://127.0.0.1:4712';
const [path, runs = 3] = process.argv.slice(2);
const FLAGS = ['--headless=new', '--no-sandbox', '--use-angle=swiftshader',
  '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
const med = (a) => a.sort((x, y) => x - y)[Math.floor(a.length / 2)];

const chrome = await chromeLauncher.launch({ chromeFlags: FLAGS,
  chromePath: process.env.CHROME_PATH });
const rows = [];
for (let i = 0; i < +runs; i += 1) {
  const r = await lighthouse(`${BASE}${path}`, { port: chrome.port,
    onlyCategories: ['performance'], output: 'json', logLevel: 'error' });
  const a = r.lhr.audits;
  rows.push({ score: r.lhr.categories.performance.score * 100,
    lcp: a['largest-contentful-paint'].numericValue,
    cls: a['cumulative-layout-shift'].numericValue,
    tbt: a['total-blocking-time'].numericValue,
    fcp: a['first-contentful-paint'].numericValue,
    kb: a['total-byte-weight'].numericValue / 1024 });
}
await chrome.kill();
const out = {};
for (const k of Object.keys(rows[0])) {
  out[k] = +med(rows.map((r) => r[k])).toFixed(3);
}
console.log(path, JSON.stringify(out));
