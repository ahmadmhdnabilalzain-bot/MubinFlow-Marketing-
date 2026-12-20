// The lab vitals run inside the build step (LEDGER 4tc, item 9): a
// build is refused when a reading is over the budget, when Lighthouse
// or Chromium is missing, and passes inside the budget. A stand-in
// Lighthouse writes the reading, so the real path is exercised.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { vitalsRefusals } from './lib/build-seo-gate.mjs';
import { goodFiles, today, writeSite } from './lib/seo-geo-fixture.mjs';

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'bv-'));
function fakeLighthouse(lcp) {
  const f = path.join(tmp, `lh-${lcp}.mjs`);
  fs.writeFileSync(f, `#!${process.execPath}
import fs from 'node:fs';
const out = process.argv.find((a) => a.startsWith('--output-path='))
  .split('=')[1];
fs.writeFileSync(out, JSON.stringify({ audits: {
  'largest-contentful-paint': { numericValue: ${lcp} },
  'cumulative-layout-shift': { numericValue: 0.01 },
  'total-blocking-time': { numericValue: 20 },
  'first-contentful-paint': { numericValue: 900 } }, categories: {
  performance: { score: 0.99 }, seo: { score: 1 },
  accessibility: { score: 1 } } }));
`);
  fs.chmodSync(f, 0o755);
  return f;
}
const site = writeSite(goodFiles(today()));
const order = path.join(path.dirname(site), 'order.json');
const rec = { buildDir: path.basename(site) };
const env = (lcp) => ({ LIGHTHOUSE_BIN: fakeLighthouse(lcp),
  CHROME_PATH: process.execPath, LIGHTHOUSE_RUNS: '1' });

test('a reading over the budget refuses the build', async () => {
  const r = await vitalsRefusals(rec, order, env(4200));
  assert.match(r.join('\n'), /lab vitals \(item 9\).*largest-contentful/s);
});

test('a reading inside the budget passes', async () => {
  assert.deepEqual(await vitalsRefusals(rec, order, env(1500)), []);
});

test('no Lighthouse is a refusal, never an unmeasured pass', async () => {
  const r = await vitalsRefusals(rec, order, { LIGHTHOUSE_BIN:
    path.join(tmp, 'nope'), CHROME_PATH: process.execPath });
  assert.match(r[0], /could not run.*needs Lighthouse/);
  const c = await vitalsRefusals(rec, order, { LIGHTHOUSE_BIN: 'x',
    CHROME_PATH: path.join(tmp, 'no-chrome') });
  assert.match(c[0], /lab vitals run/);
});

test('only an explicit off skips it', async () => {
  assert.deepEqual(await vitalsRefusals(rec, order,
    { SEO_GEO_VITALS: 'off' }), []);
});

test('the readiness check names a missing Lighthouse or Chromium', async () => {
  const { missingTools } = await import('./lib/build-machine.mjs');
  const { main } = await import('./build-machine-ready.mjs');
  const none = missingTools({ PATH: '', CHROME_PATH: path.join(tmp, 'x') });
  assert.deepEqual(none.map((m) => m.tool), ['LIGHTHOUSE_BIN',
    'CHROME_PATH']);
  const have = { LIGHTHOUSE_BIN: fakeLighthouse(1), CHROME_PATH:
    process.execPath };
  assert.deepEqual(missingTools(have), []);
  const log = console.log;
  const out = [];
  console.log = (s) => out.push(s);
  try {
    assert.equal(main({ PATH: '', CHROME_PATH: path.join(tmp, 'x') }), 1);
    assert.equal(main(have), 0);
  } finally { console.log = log; }
  assert.match(out.join('\n'), /MISSING LIGHTHOUSE_BIN/);
});

test('a build with no Lighthouse on the machine is refused by name',
  async () => {
    const r = await vitalsRefusals(rec, order, { PATH: '',
      CHROME_PATH: process.execPath });
    assert.match(r[0], /missing LIGHTHOUSE_BIN/);
  });
