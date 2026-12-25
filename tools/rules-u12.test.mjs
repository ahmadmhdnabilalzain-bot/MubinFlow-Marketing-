// LEDGER build-out unit U12: proofs for 4mt (no reference site
// re-skinned) and 4mw (noticeably above the floor). Each runs the real
// floor judge and the real free layout check with a stubbed model seat
// (no paid call), and plants the violation it must refuse.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { register } from 'tsx/esm/api';
import { layoutGate } from './lib/floor-layout-gate.mjs';
import { loadFloor } from './lib/reskin-check.mjs';
import { manifestFromPrint, reskin } from './lib/layout-testkit.mjs';

register();
const c = await import('../packages/contract/src/index.ts');
const m = await import('../packages/marketing/src/marketing/index.ts');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const rd = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const enc = new TextEncoder();
const cap = (who) => ({ files: [{ name: 'desktop.png',
  bytes: enc.encode(who) }], measures: null });
const at = (n) => ({ type: n, colour: n, layout: n, navigation: n,
  imagery: n, motion: n, interaction: n, clarity: n, phone: n });

/** A stub seat: ours scores `ours`, the floor 8; `say` answers the
 * re-skin question for each floor letter. */
const seat = (ours, say = () => ({ yes: false })) => async ({ files }) => {
  const out = {};
  const reskinned = {};
  for (const f of files) {
    const who = new TextDecoder().decode(f.bytes);
    const n = who === 'ours' ? ours : 8;
    out[f.name[0]] = { ...at(n), originality: n };
    if (who !== 'ours') reskinned[f.name[0]] = say(f.name[0]);
  }
  // the real judge answers with its own words beside the scores
  const words = 'Scored side by side, every page named.';
  return { text: JSON.stringify({ ...out, reskin: reskinned, words }),
    costUsd: 0.1, model: 'stub' };
};
const run = (judge, round = 1) => m.marketingFloorJudge({
  capture: async (u) => cap(u), shuffle: (a) => a, judge,
  now: () => '2026-12-20T09:00:00.000Z' }, { job: 'INT-rules-u12',
  kind: 'page', subject: 'v1', round, sector: 'software',
  ours: { ...cap('ours'), measures: { lcpMs: 1000, loadMs: 1500 } } });

test('4mt: a judge that says "re-skin" sends a perfect page back',
  async () => {
    const clean = await run(seat(10));
    assert.equal(clean.outcome, 'pass');
    const v = await run(seat(10, (l) => (l === 'B'
      ? { yes: true, reason: 'same hero, grid and footer order' }
      : { yes: false })));
    assert.deepEqual(v.falls, []);
    assert.equal(v.outcome, 'back');
    assert.equal(v.reskin[0].by, 'judge');
    assert.match(v.reskin[0].reason, /same hero/);
    assert.equal((await run(seat(10, () => ({ yes: true, reason: 'x' })),
      3)).outcome, 'held');
  });

test('4mt: the free layout check sends a colour-swapped floor site '
  + 'back at no cost, and lets an original layout on', () => {
  const floor = loadFloor(root);
  const sites = Object.keys(floor.prints);
  assert.ok(sites.length > 0, 'no floor site was read');
  const make = c.marketingFloorLayoutVerdict ?? m.marketingFloorLayoutVerdict;
  const planted = (man) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rules-u12-'));
    fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify(man));
    return dir;
  };
  const job = { root, job: 'INT-rules-u12', kind: 'page', subject: 'v1',
    round: 1, sector: 'software', now: () => '2026-12-20T09:00:00.000Z' };
  for (const url of sites) {
    const dir = planted(reskin(manifestFromPrint(floor.prints[url])));
    const g = layoutGate(make, { ...job, dir });
    assert.equal(g.verdict.outcome, 'back', url);
    assert.equal(g.verdict.costUsd, 0, url);
    assert.equal(g.verdict.reskin[0].by, 'layout', url);
  }
  const own = { desktop: [['header', 0.01, 0, '-'], ['hero', 0.2, 1, 'R'],
    ['text', 0.1, 0, '-'], ['media', 0.2, 1, 'C'], ['text', 0.1, 0, '-'],
    ['media', 0.2, 1, 'C'], ['form', 0.1, 0, '-'],
    ['footer', 0.09, 0, '-']] };
  own.phone = own.desktop;
  const g = layoutGate(make, { ...job, dir: planted(
    manifestFromPrint(own)) });
  assert.equal(g.verdict, undefined);
});

test('4mt: the floor gate runs the layout check before any paid call, '
  + 'and every maker is told never to re-skin', () => {
  const src = rd('tools/floor-gate.mjs');
  const body = src.slice(src.indexOf('export async function floorVerdict'));
  const order = (t) => t.indexOf('layoutGate(') < t.indexOf(
    'marketingFloorJudge(') && t.indexOf('layoutGate(') > 0;
  assert.ok(order(body), 'layoutGate must come before the judge');
  const swapped = body.replace('layoutGate(', 'zzGate(')
    .replace('marketingFloorJudge(', 'layoutGate(');
  assert.equal(order(swapped), false);
  assert.match(c.MARKETING_FLOOR_NO_RESKIN, /never reproduce a reference/);
  assert.match(c.MARKETING_FLOOR_NO_RESKIN, /re-skin/);
  assert.match(rd('packages/marketing/src/marketing/services/'
    + 'council-prompts.ts'), /MARKETING_FLOOR_NO_RESKIN/);
});

test('4mw: ours must beat the best floor site by the margin on '
  + 'aesthetics, usability and originality', async () => {
  assert.equal(c.MARKETING_FLOOR_MARGIN, 1);
  assert.deepEqual([...c.MARKETING_FLOOR_SUMMARIES], ['aesthetics',
    'usability', 'originality']);
  const equal = await run(seat(8));
  assert.equal(equal.outcome, 'back');
  assert.deepEqual(equal.falls.map((f) => f.criterion), ['aesthetics',
    'usability', 'originality']);
  const above = await run(seat(10));
  assert.deepEqual(above.falls, []);
  assert.equal(above.outcome, 'pass');
  const point = await run(async (x) => {
    const r = await seat(10)(x);
    const o = JSON.parse(r.text);
    for (const f of x.files) {
      if (new TextDecoder().decode(f.bytes) === 'ours') {
        o[f.name[0]].layout = 5;
      }
    }
    return { ...r, text: JSON.stringify(o) };
  });
  assert.ok(point.falls.some((f) => f.criterion === 'layout'));
  assert.equal(point.outcome, 'back');
});

test('4mw: the margin lives in one file and makers are told to '
  + 'exceed the floor', () => {
  const file = JSON.parse(rd('org/floor-margin.json'));
  assert.equal(file.margin, c.MARKETING_FLOOR_MARGIN);
  assert.ok(file.margin >= 1, 'the margin is at least one point');
  assert.match(c.MARKETING_FLOOR_NO_RESKIN, /minimum, not the ceiling/);
  assert.match(c.MARKETING_FLOOR_NO_RESKIN,
    /noticeably exceeds\s+them in aesthetics, usability and originality/);
});
