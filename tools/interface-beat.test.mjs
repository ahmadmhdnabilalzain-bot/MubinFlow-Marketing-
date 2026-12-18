// The interface beat holds (LEDGER 4oa, 4nh): the judge's answer is
// checked, ours wins only on two rounds, every pair names real rows and
// files, and a catalogue row that says "ours" through a verdict file
// has a verdict that really says ours.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { flat, urlOf } from './lib/horizonx-catalogue.mjs';
import { clip, judgePrompt, mask, normalisePair, orders, overall,
  pairRows, parseJudgement, rivalFiles, rivalText, rowAfter, unmask,
  verdictPath, verdictProblems } from './lib/interface-beat.mjs';
import { apply } from './interface-rows.mjs';
import { parseArgs } from './interface-beat.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const cfg = JSON.parse(fs.readFileSync(path.join(ROOT,
  'org/interface-pairs.json'), 'utf8'));
const pairs = cfg.pairs.map(normalisePair);
const c = JSON.parse(fs.readFileSync(path.join(ROOT,
  'org/horizonx-catalogue/c.json'), 'utf8'));
const good = { winner: 'A', scoreA: 8, scoreB: 5, missingInA: [],
  missingInB: ['x'], reason: 'A is fuller.' };
const withRound = (o) => ({ outcome: o });

test('the judge answer is read when it is in shape', () => {
  assert.deepEqual(parseJudgement(`ok\n${JSON.stringify(good)}`), good);
});

test('a judge answer out of shape is refused', () => {
  for (const bad of ['no json', JSON.stringify({ ...good, winner: 'C' }),
    JSON.stringify({ ...good, scoreA: 11 }),
    JSON.stringify({ ...good, missingInA: 'x' }),
    JSON.stringify({ ...good, winner: 'B' })]) {
    assert.throws(() => parseJudgement(bad));
  }
});

test('unmask turns A and B back into ours and theirs', () => {
  assert.equal(unmask(good, true).outcome, 'ours');
  assert.equal(unmask(good, false).outcome, 'rival');
  assert.equal(unmask(good, false).ours, 5);
  const tie = { ...good, winner: 'tie', scoreA: 6, scoreB: 6 };
  assert.equal(unmask(tie, true).outcome, 'tie');
});

test('ours wins only when it wins both rounds', () => {
  assert.equal(overall([withRound('ours'), withRound('ours')]), 'ours');
  assert.equal(overall([withRound('ours'), withRound('tie')]), 'tie');
  assert.equal(overall([withRound('ours'), withRound('rival')]), 'rival');
  assert.throws(() => overall([withRound('ours')]), /two rounds/);
});

test('the two rounds put ours on opposite sides', async () => {
  const { shuffler } = await import('./lib/floor-run.mjs');
  for (let seed = 0; seed < 20; seed++) {
    const [x, y] = orders(shuffler(seed));
    assert.notEqual(x, y);
  }
  const sides = new Set(Array.from({ length: 20 },
    (_, s) => orders(shuffler(s))[0]));
  assert.equal(sides.size, 2, 'the first round is not always one side');
});

test('names are masked and long text is clipped with a note', () => {
  assert.equal(mask('HorizonX at horizonx.so'),
    'the service at service.example');
  const t = clip('x'.repeat(100), 40);
  assert.match(t, /60 characters cut/);
  assert.ok(t.length < 100);
  assert.equal(clip('short', 40), 'short');
});

test('the prompt shows both versions and asks for JSON only', () => {
  const p = judgePrompt({ what: 'W.', a: 'AAA', b: 'BBB' });
  assert.match(p, /=== A ===\nAAA/);
  assert.match(p, /=== B ===\nBBB/);
  assert.match(p, /one JSON object and nothing else/);
  assert.match(p, /loopback address is a placeholder/);
});

test('every pair names rows that exist, once, and are not repeated', () => {
  const seen = new Set();
  for (const p of pairs) {
    const rows = pairRows({ c }, p.rows);
    assert.equal(rows.length, p.rows.length, p.id);
    for (const r of rows) {
      const k = r.id ?? urlOf(r);
      assert.ok(!seen.has(k), `${k} is in two pairs`);
      seen.add(k);
    }
  }
});

test('a pair that names a missing row fails', () => {
  assert.throws(() => pairRows({ c }, ['claim-9999']), /0 rows match/);
  assert.throws(() => pairRows({ c }, ['https://horizonx.so/nowhere']),
    /0 rows match/);
});

test('every pair reads held files that are listed with a hash', () => {
  const list = fs.readFileSync(path.join(ROOT,
    'lab/w-hx-c/shots.sha256'), 'utf8');
  for (const f of rivalFiles(pairs)) {
    assert.ok(list.includes(f), `${f} is not in shots.sha256`);
  }
  assert.equal(new Set(pairs.map((p) => p.id)).size, pairs.length);
  for (const p of pairs) assert.ok(p.rows.length, `${p.id}: no rows`);
});

test('a rival side with nothing in it is refused', () => {
  assert.throws(() => rivalText(ROOT, { files: [] }, new Map()),
    /nothing in it/);
  assert.throws(() => rivalText(ROOT, { claims: ['claim-0'] }, new Map()),
    /no claim row/);
});

test('ours text comes from the real server, not from a file', () => {
  for (const p of pairs) {
    assert.ok(p.ours.http || p.ours.mcp, `${p.id}: no way to make ours`);
  }
});

function verdictIn(dir, id, over) {
  const rel = verdictPath(id);
  fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true });
  const r = (o) => ({ outcome: o });
  fs.writeFileSync(path.join(dir, rel), JSON.stringify({ outcome: 'ours',
    date: '2026-12-18T09:00:00.000Z', rounds: [r('ours'), r('ours')],
    ...over }));
  return rel;
}

test('a verdict file must say ours from two rounds', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ib-'));
  try {
    assert.deepEqual(verdictProblems(dir, verdictIn(dir, 'a', {})), []);
    assert.match(verdictProblems(dir, verdictIn(dir, 'b', {
      outcome: 'rival', rounds: [{ outcome: 'rival' }, { outcome: 'rival' }],
    })).join(), /outcome rival/);
    assert.match(verdictProblems(dir, verdictIn(dir, 'c', {
      rounds: [{ outcome: 'ours' }] })).join(), /fewer than two/);
    assert.match(verdictProblems(dir, verdictIn(dir, 'd', {
      rounds: [{ outcome: 'ours' }, { outcome: 'rival' }] })).join(),
    /does not follow/);
    assert.match(verdictProblems(dir, 'lab/nope.json').join(), /no verdict/);
    assert.match(verdictProblems(dir, verdictIn(dir, 'e', {
      date: '2026-12-18T02:00:00.000Z' })).join(), /\(4op\)/);
    assert.match(verdictProblems(dir, verdictIn(dir, 'f', {
      date: undefined })).join(), /\(4op\)/);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('every verdict a catalogue row names says ours', () => {
  const named = [];
  for (const r of c) {
    if (r.gap) continue; // a gap names its verdict as history only
    for (const f of (r.ours ?? []).map(flat)) {
      if (f.startsWith('lab/w-gap-mcp/verdicts/')) named.push(f);
    }
  }
  for (const f of new Set(named)) {
    assert.deepEqual(verdictProblems(ROOT, f), [], f);
  }
});

test('the runner refuses an argument it does not know', () => {
  assert.deepEqual(parseArgs(['--pair', 'robots', '--seed', '3']),
    { pair: 'robots', seed: '3' });
  assert.throws(() => parseArgs(['--all']), /unknown argument/);
});

const pair = { id: 'robots', rows: [], files: ['packages/x/a.ts'] };
const lost = { outcome: 'rival', date: '2026-12-18T10:00:00Z', rounds: [
  { outcome: 'rival', ours: 3, rival: 8, reason: 'r',
    oursLacks: ['no sensitive paths'] },
  { outcome: 'rival', ours: 4, rival: 8, reason: 'r2',
    oursLacks: ['a very long note '.repeat(8), 'second', 'third',
      'fourth'] }] };
const gapRow = () => ({ url: 'https://horizonx.so/robots.txt',
  ours: ['skills/old.md'], gap: { reason: 'we run no MCP server',
    unit: 'w-hx-mcp-server' } });

test('a won pair moves the row to ours with files and verdict', () => {
  const r = rowAfter(gapRow(), pair, { outcome: 'ours', rounds: [],
    date: '2026-12-18T09:00:00.000Z' });
  assert.equal(r.gap, undefined);
  assert.deepEqual(r.ours, ['skills/old.md', 'packages/x/a.ts',
    verdictPath('robots')]);
});

test('4op: a win made before the cut leaves the row a gap', () => {
  for (const date of ['2026-12-18T02:59:59Z', undefined]) {
    const row = { ...gapRow(), ours: ['skills/old.md', verdictPath('robots')] };
    const won = { outcome: 'ours', ours: 8, rival: 6, reason: 'r',
      oursLacks: [] };
    const r = rowAfter(row, pair, { outcome: 'ours', rounds: [won, won],
      date });
    assert.match(r.gap.reason.join(' '), /^not judged \(4op\):/);
    assert.deepEqual(r.ours, ['skills/old.md']);
  }
});

test('a lost pair keeps the gap and records scores and next change', () => {
  const r = rowAfter(gapRow(), pair, lost);
  assert.equal(r.gap.unit, 'w-hx-mcp-server');
  assert.match(flat(r.gap.scores), /rival: ours 3\/4 vs 8\/8 \(2026-12-18\)/);
  assert.match(flat(r.gap.next), /^a very long note/);
  assert.deepEqual(r.ours, ['skills/old.md']);
  for (const k of ['verdict', 'scores', 'next']) {
    for (const l of [].concat(r.gap[k])) assert.ok(l.length <= 62, k);
  }
});

test('apply touches only rows of this unit, and only pairs judged', () => {
  const other = { ...gapRow(), gap: { reason: 'x', unit: 'w-other' } };
  const p = { ...pair, rows: ['https://horizonx.so/robots.txt'] };
  const one = apply([gapRow()], [p], () => lost);
  assert.equal(flat(one.rows[0].gap.scores).startsWith('rival'), true);
  const two = apply([other], [p], () => lost);
  assert.deepEqual(two.rows[0], other);
  const none = apply([gapRow()], [p], () => null);
  assert.deepEqual(none.rows[0], gapRow());
  assert.deepEqual(none.done, []);
});

test('every pair names the code files that hold its rows', () => {
  for (const p of pairs) {
    assert.ok(p.files.length, `${p.id}: no files`);
    for (const f of p.files) {
      assert.ok(fs.existsSync(path.join(ROOT, f)), `${p.id}: no ${f}`);
    }
  }
});
