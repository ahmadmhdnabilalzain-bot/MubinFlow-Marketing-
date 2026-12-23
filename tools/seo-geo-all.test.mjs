// The all-sites SEO and GEO check (LEDGER 4tc): job builds must pass
// every gate; mubinflow.ae may fail only the gates its open-gaps file
// names, and a stale or missing name fails the check.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { jobBuilds, judged, main, ratchet, readGaps }
  from './check-seo-geo-all.mjs';
import { goodFiles, today, writeSite } from './lib/seo-geo-fixture.mjs';
import { checkSeoGeoDir } from './lib/seo-geo-gates.mjs';

test('the ratchet names open, new and stale gates', () => {
  const report = { problems: [{ gate: 'bluf' }, { gate: 'slugs' }] };
  const k = ratchet(report, { bluf: 'x', nap: 'y' });
  assert.deepEqual(k, { open: ['bluf'], fresh: ['slugs'],
    stale: ['nap'] });
});

test('job builds are found in jobs/<job>/build', () => {
  const jobs = fs.mkdtempSync(path.join(os.tmpdir(), 'jobs-'));
  fs.mkdirSync(path.join(jobs, 'a', 'build'), { recursive: true });
  fs.mkdirSync(path.join(jobs, 'b'), { recursive: true });
  assert.deepEqual(jobBuilds(jobs), [path.join(jobs, 'a', 'build')]);
});

test('a job build is held to every gate, a good one passes', () => {
  const good = writeSite(goodFiles(today()));
  assert.equal(checkSeoGeoDir(good, { origin: 'https://example.test' }).ok,
    true);
  const bad = writeSite({ ...goodFiles(today()), 'sitemap.xml': '' });
  assert.equal(checkSeoGeoDir(bad, { origin: 'https://example.test' }).ok,
    false);
});

test('gaps may be a string or lines; the shipped file reads', () => {
  const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'g-')), 'g.json');
  fs.writeFileSync(f, JSON.stringify({ a: ['one', 'two'], b: 'three' }));
  assert.deepEqual(readGaps(f), { a: 'one two', b: 'three' });
  assert.ok(Object.keys(readGaps()).length > 0);
});

test('a job build may fail only the gates named beside it', () => {
  const report = { problems: [{ gate: 'glossary', items: [39], where: 'x',
    message: 'none' }] };
  assert.equal(judged('job', report, { glossary: 'copy round' }).bad, 0);
  assert.equal(judged('job', report, {}).bad, 1);
  assert.equal(judged('job', { problems: [] }, { glossary: 'w' }).bad, 1);
});

test('the repository check passes with its named gaps only', async () => {
  const log = console.log;
  const out = [];
  console.log = (s) => out.push(s);
  try { assert.equal(await main([]), 0); } finally { console.log = log; }
  assert.match(out.join('\n'), /mubinflow\.ae build: \d+ problems/);
  assert.match(out.join('\n'), /OPEN GAP org-complete/);
  assert.match(out.join('\n'), /OPEN GAP glossary: item 39/);
});
