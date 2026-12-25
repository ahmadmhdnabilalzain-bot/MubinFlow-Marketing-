// LEDGER 4oa for the cursor-library unit: a catalogue row is ours only
// with a winning verdict of its family's pair, named in the row; the
// pair list covers every cursor; the rows are settled from the verdict
// file; the beat tool's helpers hold.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { latest, settle, slugOf, UNIT, wrap, VERDICT_FILE }
  from './lib/cursor-rows.mjs';
import { filesOf, main as settleRows } from './cursors-rows.mjs';
import { verdictCounts } from './lib/verdict-void.mjs';
import { parseArgs, rivalUrl } from './cursors-beat.mjs';
import { ROUTE } from './lib/cursor-shoot.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const read = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));
const pairs = read('org/cursor-pairs.json');
const verdicts = read('org/cursor-verdicts.json');
const cat = read('packages/cursor-library/catalogue.json');
const rows = ['d', 'd2', 'd3'].flatMap((p) => read(
  `org/horizonx-catalogue/${p}.json`)).filter((r) => r.family === 'cursor'
  && r.url.length);
const mine = rows.filter((r) => r.gap?.unit === UNIT || r.verdict);

test('every library cursor has a family pair that is judged', () => {
  const ids = cat.items.map((i) => i.id);
  assert.equal(ids.length, 41);
  const judged = new Set(pairs.pairs.map((p) => p.cursor));
  for (const id of ids) {
    const rep = pairs.families[id];
    assert.ok(rep, `${id} has no family pair`);
    assert.ok(judged.has(rep), `${id}: pair ${rep} is not in pairs`);
  }
  assert.deepEqual(Object.keys(pairs.families).sort(), [...ids].sort());
});

test('every pair names a library cursor and a legal route', () => {
  const ids = new Set(cat.items.map((i) => i.id));
  for (const p of pairs.pairs) {
    assert.ok(ids.has(p.cursor), `${p.cursor} is not in the library`);
    assert.ok(p.family, `${p.cursor}: no family`);
    for (const [x, y] of p.route ?? ROUTE) {
      assert.ok(x >= 0 && x <= 1 && y >= 0 && y <= 1);
    }
  }
  assert.equal(new Set(pairs.pairs.map((p) => p.cursor)).size,
    pairs.pairs.length);
});

test('a row of the unit is ours only with a winning verdict of its pair',
  () => {
    assert.ok(mine.length >= 40, `${mine.length} cursor rows`);
    for (const r of mine) {
      const rep = pairs.families[slugOf(r)];
      if (!rep) continue; // the index page row
      if (r.ours) {
        assert.ok(!r.gap, `${r.url}: ours and gap`);
        assert.equal(r.verdict?.file, VERDICT_FILE, `${r.url}: no verdict`);
        assert.equal(r.verdict.effect, rep, `${r.url}: wrong pair`);
        const v = verdicts.verdicts.find((x) => x.effect === rep
          && x.round === r.verdict.round);
        assert.ok(v, `${r.url}: verdict ${rep} r${r.verdict.round} missing`);
        assert.equal(v.outcome, 'win', `${r.url}: verdict is not a win`);
        assert.ok(verdictCounts(v), `${r.url}: verdict is void (4op)`);
        assert.deepEqual(v.falls, []);
        for (const f of r.ours) {
          assert.ok(fs.existsSync(path.join(ROOT, f)), `${f} missing`);
        }
      } else {
        assert.equal(r.gap.unit, UNIT);
        assert.match(r.gap.reason.join(' '), /cursor-library/);
      }
    }
  });

test('the rows are settled from the verdicts (run cursors-rows.mjs)', () => {
  assert.equal(settleRows(['--check']), 0);
});

test('settle: a win makes the row ours and names the verdict', () => {
  const row = { url: 'https://horizonx.so/cursors/x', family: 'cursor',
    gap: { reason: ['r'], unit: UNIT } };
  const v = { effect: 'x', round: 3, outcome: 'win', falls: [] };
  const r = settle(row, { rep: 'x', verdict: v, files: ['a.ts'] });
  assert.deepEqual(r.ours, ['a.ts']);
  assert.deepEqual(r.verdict, { file: VERDICT_FILE, effect: 'x',
    round: 3 });
  assert.equal(r.gap, undefined);
});

test('settle: a loss stays a gap with the scores and the next change',
  () => {
    const row = { url: 'u', family: 'cursor', ours: ['a.ts'],
      verdict: { file: VERDICT_FILE, effect: 'x', round: 1 } };
    const v = { effect: 'x', round: 2, outcome: 'lose', oursOverall: 4.5,
      oursOriginality: 4, rivalOriginality: 6,
      falls: [{ criterion: 'colour', ours: 4, floor: 6 }] };
    const r = settle(row, { rep: 'x', verdict: v, files: [],
      next: 'richer colour' });
    assert.equal(r.ours, undefined);
    assert.equal(r.verdict, undefined);
    const text = r.gap.reason.join(' ');
    assert.match(text, /lost, ours 4.5/);
    assert.match(text, /colour 4<6/);
    assert.match(text, /Next: richer colour/);
    for (const l of r.gap.reason) assert.ok(l.length <= 70);
  });

test('settle: no verdict yet says so', () => {
  const r = settle({ url: 'u', family: 'cursor' }, { rep: 'x',
    verdict: null, files: [], next: 'judge it' });
  assert.match(r.gap.reason.join(' '), /Not judged/);
});

test('latest takes the latest win, else the highest round', () => {
  const at = '2026-12-18T09:00:00.000Z';
  const v = { verdicts: [{ effect: 'a', round: 1, outcome: 'lose', at },
    { effect: 'a', round: 3, outcome: 'lose', at }, { effect: 'b', round: 9,
      at }, { effect: 'c', round: 2, outcome: 'win', at },
    { effect: 'c', round: 4, outcome: 'lose', at }] };
  assert.equal(latest(v, 'a').round, 3);
  assert.equal(latest(v, 'c').round, 2);
  assert.equal(latest(v, 'z'), null);
});

test('4op: latest never returns a verdict made before the cut', () => {
  const old = { effect: 'a', round: 1, outcome: 'win',
    at: '2026-12-18T02:59:59.000Z' };
  const undated = { effect: 'a', round: 2, outcome: 'win' };
  assert.equal(latest({ verdicts: [old, undated] }, 'a'), null);
  const fresh = { ...old, round: 3, at: '2026-12-18T03:00:00.000Z' };
  assert.equal(latest({ verdicts: [old, undated, fresh] }, 'a').round, 3);
});

test('wrap keeps lines short and loses no word', () => {
  const s = 'one two three four five six seven eight nine ten eleven';
  const w = wrap(s, 20);
  assert.equal(w.join(' '), s);
  for (const l of w) assert.ok(l.length <= 20);
});

test('every library cursor has a source file the rows can name', () => {
  for (const i of cat.items) {
    const f = filesOf(i.id);
    assert.ok(fs.existsSync(path.join(ROOT, f[0])), f[0]);
  }
});

test('the beat tool reads its arguments and builds the rival address', () => {
  assert.deepEqual(parseArgs(['--said', 'what I made',
    '--cursor', 'silky', '--round', '3']),
    { round: 3, cursor: 'silky', said: 'what I made' });
  assert.throws(() => parseArgs(['--nope']), /unknown argument/);
  assert.equal(rivalUrl({ cursor: 'silky' }),
    'https://horizonx.so/cursors/silky');
});
