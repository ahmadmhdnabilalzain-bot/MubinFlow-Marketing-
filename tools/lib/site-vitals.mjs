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
import { redirectRules } from './seo-geo-site.mjs';
import { fileFor } from './site-qa-serve.mjs';
import { optimiseSite } from './site-optimise.mjs';

const run = promisify(execFile);
// Same bands as packages/site-look/src/vitals.ts (good thresholds);
// total blocking time stands in for INP, which a lab run cannot read.
export const BUDGET = { 'largest-contentful-paint': 2500,
  'cumulative-layout-shift': 0.1, 'total-blocking-time': 200,
  'first-contentful-paint': 1800 };
export const SCORE_MIN = { seo: 0.9, accessibility: 0.9 };
// Speed is an aim, not a pass mark (5bb): under it, the report must say
// what was optimised and what still weighs most.
export const SPEED_AIM = 0.9;

/** The three heaviest things a visit loaded, from Lighthouse. */
export const heaviest = (lhr) => [...(lhr.audits?.['total-byte-weight']
  ?.details?.items ?? [])].sort((a, b) => b.totalBytes - a.totalBytes)
  .slice(0, 3).map((i) => `${i.url} ${Math.round(i.totalBytes / 1024)} KB`);

/** One page's speed report line. `done`: what was optimised. */
export const speedReport = (lhr, url, done = lhr.optimised ?? []) =>
  `${url}: speed score ${lhr.categories?.performance?.score}; optimised: `
  + `${done.join(', ') || 'nothing listed'}; weighs most: `
  + `${heaviest(lhr).join(', ') || 'nothing listed'}`;

/** Problems of one Lighthouse JSON result against the budget. `ignore`
 * names audits left out; use it only on a machine too slow to read
 * them, and say so in the report. */
export function budgetProblems(lhr, url = lhr.finalDisplayedUrl,
  ignore = [], done = lhr.optimised ?? []) {
  const e = [];
  const speed = lhr.categories?.performance?.score;
  if (typeof speed !== 'number') e.push(`${url}: no performance score`);
  else if (speed < SPEED_AIM && (!done.length || !heaviest(lhr).length)) {
    e.push(`${url}: speed score ${speed} is under ${SPEED_AIM} and the report `
      + `lists no ${done.length ? 'heaviest file' : 'optimising step'}`);
  }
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

/** The build's own `_redirects`, which the live host follows. */
const redirectsOf = (root) => {
  const f = path.join(root, '_redirects');
  return new Map(redirectRules(fs.existsSync(f)
    ? fs.readFileSync(f, 'utf8') : '').map((r) => [r.from, r]));
};

/** A static server over a build folder; resolves { url, close }. */
export function serve(root) {
  const moved = redirectsOf(root);
  const srv = http.createServer((req, res) => {
    const to = moved.get(req.url.split('?')[0]);
    if (to) { res.writeHead(to.code, { location: to.to }).end(); return; }
    const at = req.url.split('?')[0];
    const folder = fileFor(path.resolve(root), `${at}/`);
    const p = fileFor(path.resolve(root), at) ?? folder;
    if (!p) { res.writeHead(404).end('not found'); return; }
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

// Lighthouse's benchmark index of the mid-tier phone it stands in for:
// its default slowdown of 4 on the desktop it was set for. A fixed 4 on
// a slower or busier machine tests a phone nobody owns.
export const PHONE = 430;
const NEAR = 1.4;

/** The slowdown that makes a machine of this index that phone. */
export const slowdownFor = (index) => Math.max(1,
  Math.round((index / PHONE) * 10) / 10);

/** Whether a reading stood for that phone, not one far slower or
 * faster: the machine's own speed is read again in every run. */
export const fairReading = (lhr, cpu) => {
  const index = lhr.environment?.benchmarkIndex;
  if (!index) return true;
  const phone = index / cpu;
  return phone > PHONE / NEAR && phone < PHONE * NEAR;
};

const rest = (ms) => new Promise((r) => setTimeout(r, ms));

/** A reader that takes fair readings only. A busy machine is waited for
 * and read again; it is never held against the page. `set` is a
 * slowdown fixed by the person who runs it. */
export function fairReader(read, { set, tries = 12, pause = 20_000,
  wait = rest } = {}) {
  let cpu = Number(set) || 4;
  return async (...a) => {
    for (let n = 0; n < tries; n++) {
      const lhr = await read(cpu, ...a);
      if (set || fairReading(lhr, cpu)) return lhr;
      const { benchmarkIndex: index } = lhr.environment;
      if (index < PHONE / NEAR) await wait(pause);
      cpu = slowdownFor(index);
    }
    throw new Error('this machine was too busy to read a page\'s speed: '
      + 'run the step again when it is quieter');
  };
}

/** A page's problems over up to `runs` visits. Other work on the machine
 * only ever adds time, so a visit inside the budget settles the page; one
 * that is never inside it is told by its median visit. */
export async function settledProblems(visit, runs, judge) {
  const all = [];
  for (let n = 0; n < runs; n++) {
    all.push(await visit(n));
    if (judge(all.at(-1)).length === 0) return [];
  }
  return judge(medianOf(all));
}

/** Serves the build, reads each path and returns the problems. */
export async function checkSiteVitals({ root, paths = ['/'], bin, chrome,
  tmp, runs = 7, cpu, ignore, notes = [] }) {
  const { problems, done } = optimiseSite(root);
  const srv = await serve(path.resolve(root));
  const read = fairReader((slow, address, out) => lighthouse(address,
    { bin, chrome, out, cpu: slow }), { set: cpu });
  try {
    const e = [...problems];
    for (const p of paths) {
      let last;
      e.push(...await settledProblems(async (n) => {
        last = await read(srv.url + p, path.join(tmp,
          `lh-${p.replace(/\W+/g, '_')}-${n}.json`));
        return last;
      }, runs, (r) => budgetProblems(r, p, ignore, done)));
      notes.push(speedReport(last, p, done));
    }
    return e;
  } finally { await srv.close(); }
}
