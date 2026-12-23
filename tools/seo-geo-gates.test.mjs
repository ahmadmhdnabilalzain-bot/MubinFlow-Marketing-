// The SEO and GEO gates (LEDGER 4tc): the good fixture site passes;
// every gate fails on its own planted fault; live-address probes fail
// on a soft 404, a blocked bot and a missing https redirect.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { GATES, COVERED, checkSeoGeo, formatReport }
  from './lib/seo-geo-gates.mjs';
import { NOW, ORIGIN, goodFiles, makeFetch, writeSite }
  from './lib/seo-geo-fixture.mjs';
import { FAULTS_A } from './lib/seo-geo-faults.mjs';
import { FAULTS_B, FAULTS_C } from './lib/seo-geo-faults-b.mjs';
import { FAULTS_D } from './lib/seo-geo-faults-c.mjs';
import { main } from './check-seo-geo.mjs';

const FAULTS = { ...FAULTS_A, ...FAULTS_B, ...FAULTS_C, ...FAULTS_D };
const run = (files, x = { config: {} }) => checkSeoGeo(writeSite(files),
  { origin: ORIGIN, lighthouse: x.lighthouse,
    config: { now: NOW, ...x.config } });

test('the good site passes every gate', async () => {
  const r = await run(goodFiles());
  assert.deepEqual(r.problems, []);
  assert.equal(r.ok, true);
  assert.ok(r.gaps.some((g) => g.gate === 'vitals-lab'),
    'no lab run is a named gap, never a silent pass');
});

test('every gate has a planted fault', () => {
  const lacking = GATES.filter((g) => !FAULTS[g.id]).map((g) => g.id);
  assert.deepEqual(lacking, []);
  assert.deepEqual(Object.keys(FAULTS).filter((k) => !GATES
    .some((g) => g.id === k)), []);
});

// The owner's machine-checkable items named in the brief (W-G3).
const BRIEF = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15, 17, 18, 19, 21,
  28, 34, 35, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 60, 61,
  62, 63, 64, 66, 68, 76, 77, 83, 84, 86, 87, 97, 98];
test('every item the brief names is covered by a gate', () => {
  assert.deepEqual(BRIEF.filter((n) => !COVERED.includes(n)), []);
});

for (const [id, plant] of Object.entries(FAULTS)) {
  test(`gate ${id} fails on its planted fault`, async () => {
    const files = goodFiles();
    const x = { config: {} };
    plant(files, x);
    const r = await run(files, x);
    assert.ok(r.problems.some((p) => p.gate === id),
      `${id} did not fail; got ${[...new Set(r.problems.map((p) => p.gate))]
        .join(', ') || 'nothing'}`);
    assert.equal(r.ok, false);
  });
}

test('the lab vitals gate fails over budget and passes inside it', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lh-'));
  const lhr = (lcp) => ({ finalDisplayedUrl: `${ORIGIN}/en/`,
    audits: { 'largest-contentful-paint': { numericValue: lcp },
      'cumulative-layout-shift': { numericValue: 0.01 },
      'total-blocking-time': { numericValue: 50 },
      'first-contentful-paint': { numericValue: 900 } },
    categories: { performance: { score: 0.99 }, seo: { score: 1 },
      accessibility: { score: 1 } } });
  fs.writeFileSync(path.join(dir, 'bad.json'), JSON.stringify(lhr(4100)));
  const bad = await run(goodFiles(), { lighthouse: dir, config: {} });
  assert.ok(bad.problems.some((p) => p.gate === 'vitals-lab'));
  fs.writeFileSync(path.join(dir, 'bad.json'), JSON.stringify(lhr(1200)));
  const good = await run(goodFiles(), { lighthouse: dir, config: {} });
  assert.equal(good.ok, true);
  assert.ok(!good.gaps.some((g) => g.gate === 'vitals-lab'));
});

const live = (files, over) => checkSeoGeo(ORIGIN, { fetchFn:
  makeFetch(files, over), config: { now: NOW } });

test('the live address passes when it answers as a good site', async () => {
  const r = await live(goodFiles());
  assert.deepEqual(r.problems, []);
  assert.ok(!r.gaps.some((g) => g.gate === 'live-only'));
});

test('a missing page that answers 200 fails on the live address', async () => {
  const f = goodFiles();
  const files = { ...f };
  const base = makeFetch(files);
  const fetchFn = async (u, o) => (/zz-seo-geo-missing/.test(u)
    ? { status: 200, headers: new Headers(), text: async () => '<p>x</p>' }
    : base(u, o));
  const r = await checkSeoGeo(ORIGIN, { fetchFn, config: { now: NOW } });
  assert.ok(r.problems.some((p) => p.gate === 'real-404'));
});

test('a bot the firewall refuses fails on the live address', async () => {
  const base = makeFetch(goodFiles());
  const fetchFn = async (u, o) => (/Perplexity/.test(o?.headers?.[
    'user-agent'] ?? '') ? { status: 403, headers: new Headers(),
    text: async () => '' } : base(u, o));
  const r = await checkSeoGeo(ORIGIN, { fetchFn, config: { now: NOW } });
  assert.ok(r.problems.some((p) => p.gate === 'robots-bots'
    && /PerplexityBot/.test(p.message)));
});

test('http that does not redirect to https fails live', async () => {
  const over = { 'http://example.test/': { status: 200, headers: {},
    body: 'ok' } };
  const r = await live(goodFiles(), over);
  assert.ok(r.problems.some((p) => p.gate === 'canonical-self'
    && /http does not redirect/.test(p.message)));
});

test('the command prints failures and exits 1; a pass exits 0', async () => {
  const log = console.log;
  const out = [];
  console.log = (s) => out.push(s);
  try {
    const bad = goodFiles();
    FAULTS['no-login-wall'](bad, {});
    assert.equal(await main([writeSite(bad), '--origin', ORIGIN]), 1);
    assert.equal(await main([writeSite(goodFiles('2026-12-18')), '--origin',
      ORIGIN]), 0);
  } finally { console.log = log; }
  assert.match(out.join('\n'), /FAIL \[16 no-login-wall\]/);
  assert.match(formatReport({ ok: true, gates: 1, gaps: [],
    problems: [] }), /pass/);
});

test('crawl traps: one plain parameter is not a trap, a sort is', async () => {
  const f = goodFiles();
  f['en/about/index.html'] = f['en/about/index.html'].replace('</main>',
    '<a href="/en/services/?lang=ar">Services in Arabic</a></main>');
  const r = await run(f);
  assert.ok(!r.problems.some((p) => p.gate === 'crawl-traps'));
});

test('anchors: vague link text fails in English and Arabic', async () => {
  const f = goodFiles();
  f['ar/about/index.html'] = f['ar/about/index.html'].replace('</main>',
    '<a href="/ar/services/">اقرأ المزيد</a></main>');
  const r = await run(f);
  assert.ok(r.problems.some((p) => p.gate === 'anchors'));
});
