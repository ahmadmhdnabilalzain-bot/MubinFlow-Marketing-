// The floor gate's reference captures (LEDGER 4mg): once a day per site,
// shared by concurrent judgements, no film for pictures. Stubbed: no
// network and no paid call.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { register } from 'tsx/esm/api';
import { floorVerdict } from './floor-gate.mjs';
import { cacheKey } from './lib/capture-cache.mjs';

// the verdict loads the marketing package, which is TypeScript
register();
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'floor-cache-'));
process.env.MF_CAPTURE_CACHE = path.join(tmp, 'cache');
const PIC = path.resolve(path.dirname(new URL(import.meta.url).pathname),
  '..', 'docs/references/owner-heroes/owner-r1.jpg');
const CRITERIA = ['type', 'colour', 'layout', 'navigation', 'imagery',
  'motion', 'interaction', 'clarity', 'phone', 'originality'];

/** A stub capture that writes a real folder, counts, and waits. */
function stub(ms = 0) {
  const s = { calls: [], capturePage: async (url, out, local, video) => {
    s.calls.push({ url, video });
    if (ms) await new Promise((r) => setTimeout(r, ms));
    fs.mkdirSync(out, { recursive: true });
    fs.writeFileSync(path.join(out, 'd.png'), url);
    fs.writeFileSync(path.join(out, 'manifest.json'), JSON.stringify({
      video: null, measures: { lcpMs: 1000, loadMs: 900 },
      views: [{ size: 'desktop', pictures: { full: 'd.png' } }] }));
  } };
  return s;
}

const judge = async ({ files }) => {
  const out = { reskin: {} };
  for (const f of new Set(files.map((x) => x.name[0]))) {
    out[f] = Object.fromEntries(CRITERIA.map((c) => [c, 5]));
    out.reskin[f] = { yes: false };
  }
  return { text: JSON.stringify(out), costUsd: 0,
    model: JSON.parse(fs.readFileSync(path.resolve(path.dirname(
      new URL(import.meta.url).pathname), '..', 'org/runtime.json'),
    'utf8')).models['creative-director'] };
};

let n = 0;
const args = (kind = 'pictures') => ({ kind, job: 'INT-c', subject: 'c0',
  sector: 'software', round: 1, seed: 3, ours: [PIC],
  out: path.join(tmp, `v${n++}.json`) });
const judgement = (s, kind) => floorVerdict(args(kind), {
  ensure: async () => {}, capturePage: s.capturePage, judge }).catch((e) => {
  if (!/floor judge/.test(e.message)) throw e;
});

test('a second judgement within the day makes zero captures', async () => {
  const s = stub();
  await judgement(s);
  const first = s.calls.length;
  assert.ok(first >= 3, `first judgement captured ${first}`);
  await judgement(s);
  assert.equal(s.calls.length, first);
});

test('five concurrent judgements share the captures', async () => {
  fs.rmSync(process.env.MF_CAPTURE_CACHE, { recursive: true, force: true });
  const s = stub(2000);
  const t0 = Date.now();
  await Promise.all([1, 2, 3, 4, 5].map(() => judgement(s)));
  const ms = Date.now() - t0;
  const urls = s.calls.map((c) => c.url);
  assert.equal(new Set(urls).size, urls.length, 'a site captured twice');
  // 5 x 3 sites at 2 s each, one after another, would be 30 s.
  assert.ok(ms < 4000, `five judgements took ${ms} ms`);
  console.log(`timing: five concurrent judgements, 2 s captures: ${ms} ms`);
});

test('pictures ask for no video; a page asks for one', async () => {
  fs.rmSync(process.env.MF_CAPTURE_CACHE, { recursive: true, force: true });
  const p = stub();
  await judgement(p, 'pictures');
  assert.ok(p.calls.length > 0);
  assert.ok(p.calls.every((c) => c.video === false));
  const key = (video) => cacheKey({ url: 'u', video, day: '2026-12-20' });
  assert.notEqual(key(true), key(false));
});

test('a new day captures again', () => {
  const k = (day) => cacheKey({ url: 'u', video: false, day });
  assert.notEqual(k('2026-12-20'), k('2026-12-21'));
});

test.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
