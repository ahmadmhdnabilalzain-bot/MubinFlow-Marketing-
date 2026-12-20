// Lighthouse through the pre-installed Chromium. Lighthouse is not a
// dependency of the repo (it is large); give it with LIGHTHOUSE_DIR
// (a folder holding node_modules/lighthouse) or install it on the path.
// Without it the judge says "not available" and relies on its own checks.
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import path from 'node:path';

async function load(dir) {
  const req = createRequire(path.join(dir ?? process.cwd(), 'x.js'));
  try {
    const file = req.resolve('lighthouse');
    return (await import(pathToFileURL(file).href)).default;
  } catch { return null; }
}

/** Runs a mobile Lighthouse on `url`; returns scores or {unavailable}. */
export async function runLighthouse({ url, chromium, exe, dir }) {
  const lighthouse = await load(dir ?? process.env.LIGHTHOUSE_DIR);
  if (!lighthouse) return { unavailable: 'lighthouse is not installed '
    + '(set LIGHTHOUSE_DIR)' };
  const port = 9300 + Math.floor(Math.random() * 500);
  const browser = await chromium.launch({ executablePath: exe,
    args: [`--remote-debugging-port=${port}`, '--no-sandbox',
      '--disable-dev-shm-usage'] });
  try {
    const r = await lighthouse(url, { port, output: 'json',
      logLevel: 'error', onlyCategories: ['performance', 'accessibility'],
      formFactor: 'mobile' });
    const c = r.lhr.categories;
    const a = r.lhr.audits;
    const v = (id, d = 0) => a[id]?.numericValue === undefined ? null
      : +a[id].numericValue.toFixed(d);
    const pct = (k) => c[k].score === null ? null
      : Math.round(c[k].score * 100);
    return { performance: pct('performance'),
      accessibility: pct('accessibility'), lcpMs: v('largest-contentful-paint'),
      cls: v('cumulative-layout-shift', 3), tbtMs: v('total-blocking-time'),
      ...(r.lhr.runtimeError ? { note: r.lhr.runtimeError.message } : {}) };
  } finally { await browser.close(); }
}
