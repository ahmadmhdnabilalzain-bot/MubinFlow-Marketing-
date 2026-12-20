// Core Web Vitals budget of a built site (LEDGER 4nj), by a local
// Lighthouse run against a static server on this machine. Lighthouse
// is not a dependency of the repo: give its path in LIGHTHOUSE_BIN or
// have `lighthouse` on the PATH, and Chromium in CHROME_PATH. A lab
// reading of one visit on a throttled phone profile; it is not field
// data and does not say a search engine ranks the page by it.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const run = promisify(execFile);
// Same bands as packages/site-look/src/vitals.ts (good thresholds);
// total blocking time stands in for INP, which a lab run cannot read.
export const BUDGET = { 'largest-contentful-paint': 2500,
  'cumulative-layout-shift': 0.1, 'total-blocking-time': 200,
  'first-contentful-paint': 1800 };
export const SCORE_MIN = { performance: 0.9, seo: 0.9, accessibility: 0.9 };

/** Problems of one Lighthouse JSON result against the budget. `ignore`
 * names audits left out; use it only on a machine too slow to read
 * them, and say so in the report. */
export function budgetProblems(lhr, url = lhr.finalDisplayedUrl,
  ignore = []) {
  const e = [];
  for (const [id, max] of Object.entries(BUDGET)) {
    if (ignore.includes(id)) continue;
    const v = lhr.audits?.[id]?.numericValue;
    if (typeof v !== 'number') e.push(`${url}: no reading for ${id}`);
    else if (v > max) e.push(`${url}: ${id} ${Math.round(v * 1000) / 1000}`
      + ` is over the budget ${max}`);
  }
  for (const [id, min] of Object.entries(SCORE_MIN)) {
    const s = lhr.categories?.[id]?.score;
    if (typeof s !== 'number') e.push(`${url}: no ${id} score`);
    else if (s < min) e.push(`${url}: ${id} score ${s} is under ${min}`);
  }
  return e;
}

const TYPES = { '.html': 'text/html', '.css': 'text/css',
  '.js': 'text/javascript', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.txt': 'text/plain', '.xml': 'text/xml' };

/** A static server over a build folder; resolves { url, close }. */
export function serve(root) {
  const srv = http.createServer((req, res) => {
    let p = path.join(root, decodeURIComponent(req.url.split('?')[0]));
    if (!p.startsWith(root)) { res.writeHead(403).end(); return; }
    if (fs.existsSync(p) && fs.statSync(p).isDirectory()) {
      p = path.join(p, 'index.html');
    }
    if (!fs.existsSync(p)) { res.writeHead(404).end('not found'); return; }
    res.writeHead(200, { 'content-type':
      TYPES[path.extname(p)] ?? 'application/octet-stream' });
    fs.createReadStream(p).pipe(res);
  });
  return new Promise((resolve) => srv.listen(0, '127.0.0.1', () =>
    resolve({ url: `http://127.0.0.1:${srv.address().port}`,
      close: () => new Promise((r) => srv.close(r)) })));
}

/** Runs Lighthouse once on an address; returns its parsed result. */
export async function lighthouse(address, { bin, chrome, out, cpu }) {
  const args = [address, '--output=json', `--output-path=${out}`,
    '--quiet', '--only-categories=performance,seo,accessibility',
    ...(cpu ? [`--throttling.cpuSlowdownMultiplier=${cpu}`] : []),
    '--chrome-flags=--headless=new --no-sandbox --disable-gpu '
    + '--disable-dev-shm-usage'];
  // Chromium can die on a machine short of memory: try up to 3 times.
  for (let n = 1; ; n++) {
    try {
      await run(bin, args, { env: { ...process.env, CHROME_PATH: chrome },
        timeout: 250000 });
      return JSON.parse(fs.readFileSync(out, 'utf8'));
    } catch (err) {
      if (n >= 3) throw err;
    }
  }
}

const median = (a) => [...a].sort((x, y) => x - y)[a.length >> 1];

/** One result whose every reading is the median of several runs: one
 * visit in a busy machine is noisy, three are not. */
export function medianOf(runs) {
  const out = structuredClone(runs[0]);
  for (const id of Object.keys(out.audits)) {
    const v = runs.map((r) => r.audits[id]?.numericValue)
      .filter((x) => typeof x === 'number');
    if (v.length) out.audits[id].numericValue = median(v);
  }
  for (const id of Object.keys(out.categories)) {
    const v = runs.map((r) => r.categories[id]?.score)
      .filter((x) => typeof x === 'number');
    if (v.length) out.categories[id].score = median(v);
  }
  return out;
}

/** Serves the build, reads each path and returns the problems. */
export async function checkSiteVitals({ root, paths = ['/'], bin, chrome,
  tmp, runs = 3, cpu, ignore }) {
  const srv = await serve(path.resolve(root));
  try {
    const e = [];
    for (const p of paths) {
      const all = [];
      for (let n = 0; n < runs; n++) {
        const out = path.join(tmp, `lh-${p.replace(/\W+/g, '_')}-${n}.json`);
        all.push(await lighthouse(srv.url + p, { bin, chrome, out, cpu }));
      }
      e.push(...budgetProblems(medianOf(all), p, ignore));
    }
    return e;
  } finally { await srv.close(); }
}
