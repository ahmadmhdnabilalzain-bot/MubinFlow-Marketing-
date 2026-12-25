// LEDGER 4op: the owner ruled that every judging score so far is
// invalid. A verdict counts only if it carries a date on or after the
// cut in org/verdict-void.json; an undated verdict does not count. Each
// rule here fails when it is broken: the helper and its contract twin,
// the visual gate, the floor gate, the social floor, the catalogue rows
// and the row movers.
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { register } from 'tsx/esm/api';
import {
  countingVerdicts, VOID, verdictCounts, voidReason,
} from './lib/verdict-void.mjs';
import {
  restsOnVoid, voidProblems, voidRow,
} from './lib/verdict-void-rows.mjs';
import { floorShownProblems } from './lib/floor-gate.mjs';
import { socialPasses } from './lib/floor-social.mjs';
import { evidenceOf, visualShownProblems } from './lib/visual-floor.mjs';
import { evidenceFile, FRESH, passRow, passVisualRow }
  from './lib/floor-testkit.mjs';
import { holds } from './effects-imagery-judge.mjs';
import { wonPairs } from './effects-beat.mjs';
import { main as voidRows } from './verdict-void-rows.mjs';
import { verdictOf as propVerdict } from './props-rows.mjs';
import { verdictOf as fxVerdict } from
  '../packages/image-effects/live/rows.mjs';

register();
const c = await import('../packages/contract/src/index.ts');
const shader = await import(
  '../packages/shader-library/live/update-catalogue.ts');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OLD = '2026-12-18T02:59:59.999Z';
const CUT = '2026-12-18T03:00:00.000Z';
const read = (f) => JSON.parse(fs.readFileSync(path.join(root, f), 'utf8'));

test('4op: the cut is 03:00 on 18 Dec and names the ledger entry', () => {
  assert.equal(Date.parse(VOID.before), Date.parse(CUT));
  assert.deepEqual(VOID.ledger, ['4op']);
});

test('4op: a verdict counts only if dated on or after the cut', () => {
  assert.equal(verdictCounts({ at: CUT }), true);
  assert.equal(verdictCounts({ at: '2026-12-18T09:00:00Z' }), true);
  assert.equal(verdictCounts({ at: OLD }), false);
  assert.equal(verdictCounts({ at: '2026-12-17T09:00:00.000Z' }), false);
  assert.equal(verdictCounts({}), false);
  assert.equal(verdictCounts({ at: null }), false);
  assert.equal(verdictCounts({ at: 'yesterday' }), false);
  assert.equal(verdictCounts({ at: 20261218 }), false);
  assert.equal(verdictCounts(null), false);
  assert.equal(verdictCounts(undefined), false);
});

test('4op: filter(verdictCounts) does not read the index as a date',
  () => {
    // a second parameter would make filter pass its index in as the cut
    assert.equal(verdictCounts.length, 1);
    assert.equal(c.marketingVerdictCounts.length, 1);
    assert.deepEqual(countingVerdicts([{ at: OLD }, { at: CUT }, {}])
      .map((v) => v.at), [CUT]);
    assert.deepEqual([{ at: OLD }].filter(c.marketingVerdictCounts), []);
  });

test('4op: the contract twin agrees with the helper', () => {
  const cases = [{ at: CUT }, { at: OLD }, {}, { at: '' }, { at: 'x' },
    { at: '2026-12-18T03:00:00Z' }, { at: '2026-12-18T02:59:59Z' },
    { at: '2027-01-01T00:00:00.000Z' }, { at: 5 }, null, undefined];
  for (const v of cases) {
    assert.equal(c.marketingVerdictCounts(v), verdictCounts(v),
      JSON.stringify(v));
  }
  assert.equal(Date.parse(c.MARKETING_VERDICT_VOID_BEFORE),
    Date.parse(VOID.before));
  // the shader unit reads the same cut and keeps the same rule
  for (const v of cases.filter(Boolean)) {
    assert.equal(shader.verdictCounts(v), verdictCounts(v));
  }
});

test('4op: the creative-director rubric starts at the cut', () => {
  assert.equal(Date.parse(read('org/cd-rubric.json').from),
    Date.parse(VOID.before));
  assert.equal(Date.parse(c.MARKETING_CD_FROM), Date.parse(VOID.before));
});

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'verdict-void-'));
const KIND = 'concept';
evidenceFile(dir, [KIND]);
const ev = evidenceOf(read(path.relative(root,
  process.env.MF_VISUAL_EVIDENCE)));
const want = { kind: KIND, subject: 's1', version: 'v1' };
const both = (rows) => {
  const mine = visualShownProblems(rows, want, ev, 'shown');
  assert.deepEqual(mine, c.marketingVisualShownProblems(rows, want, ev,
    'shown'));
  return mine;
};

test('4op: the visual gate refuses a pass made before the cut', () => {
  const pass = passVisualRow(KIND, 's1', 'v1');
  assert.deepEqual(both([pass]), []);
  assert.match(both([{ ...pass, at: OLD }])[0], /no passing verdict/);
  assert.match(both([{ ...pass, at: '2026-12-17T09:00:00.000Z' }])[0],
    /no passing verdict/);
  const undated = { ...pass };
  delete undated.at;
  assert.match(both([undated])[0], /no passing verdict/);
  assert.deepEqual(both([{ ...pass, at: OLD }, pass]), []);
});

test('4op: the floor gate refuses a pass made before the cut', () => {
  const at = 'shown';
  const row = passRow('pictures', 'c0');
  const flow = (rows) => floorShownProblems({ floor: rows }, 'pictures',
    ['c0'], at);
  const twin = (rows) => c.marketingFloorShownProblems(rows, 'pictures',
    ['c0'], at);
  const undated = { ...row };
  delete undated.at;
  for (const rows of [[row], [{ ...row, at: OLD }], [undated], []]) {
    assert.deepEqual(flow(rows), twin(rows));
  }
  assert.deepEqual(flow([row]), []);
  assert.match(flow([{ ...row, at: OLD }])[0], /no passing floor verdict/);
  assert.match(flow([undated])[0], /no passing floor verdict/);
});

test('4op: a void pass does not block a new round', () => {
  const next = { kind: 'page', subject: 'v1', round: 2, outcome: 'pass' };
  const old = { kind: 'page', subject: 'v1', round: 1, outcome: 'pass',
    at: OLD };
  assert.deepEqual(c.marketingFloorRoundProblems([old], next), []);
  assert.match(c.marketingFloorRoundProblems([{ ...old, at: FRESH }],
    next).join(), /already passed/);
});

test('4op: a social floor pass counts only when dated after the cut', () => {
  assert.equal(socialPasses({ outcome: 'pass', at: FRESH }), true);
  assert.equal(socialPasses({ outcome: 'pass', at: OLD }), false);
  assert.equal(socialPasses({ outcome: 'pass' }), false);
  assert.equal(socialPasses({ outcome: 'back', at: FRESH }), false);
});

test('4op: a win of an effects pair counts only after the cut', () => {
  const v = (at, round = 1) => ({ effect: 'orb', round, outcome: 'win',
    rival: { id: 'horizonx', piece: 'a' }, at });
  assert.deepEqual(wonPairs({ verdicts: [v(OLD)] }), []);
  assert.deepEqual(wonPairs({ verdicts: [v(undefined)] }), []);
  assert.deepEqual(wonPairs({ verdicts: [v(OLD), v(FRESH, 2)] }),
    ['orb|horizonx|a']);
  assert.deepEqual(wonPairs(read('org/effects-verdicts.json')), []);
  const run = (at) => ({ outcome: 'win', at, ours: { colour: 7 },
    rivalScores: { colour: 6 }, oursOriginality: 7, rivalOriginality: 6 });
  assert.equal(holds([run(FRESH), run(FRESH), run(FRESH)]), true);
  assert.equal(holds([run(FRESH), run(OLD), run(FRESH)]), false);
});

const gap = { reason: ['x'], unit: 'shader-editor' };
const OLDFILE = 'lab/w-gap-shaders/verdicts/cobalt-abyss-016-r2.json';

test('4op: a row that is ours on a verdict before the cut fails', () => {
  const ours = ['packages/shader-library/src/looks/looks.json'];
  const bad = { family: 'shader', ours, verdict: OLDFILE };
  assert.ok(restsOnVoid(root, bad));
  const out = voidProblems(root, 'd:x', bad, 'd').join('\n');
  assert.match(out, /ours on a verdict made before the cut/);
  assert.match(out, /verdict key names a void verdict/);
  // an ours row with no verdict at all is no better
  const none = voidProblems(root, 'd:y', { family: 'shader', ours }, 'd');
  assert.match(none.join(), /ours with no verdict that counts/);
  // a gap that names a void verdict must say so and keep it as history
  const named = { family: 'shader', ours, gap: { ...gap,
    verdict: OLDFILE } };
  assert.match(voidProblems(root, 'd:z', named, 'd').join('\n'),
    /does not say "not judged \(4op\):"[\s\S]*move it to gap.history/);
});

test('4op: the migration puts such a row back and keeps its history', () => {
  const ours = ['packages/shader-library/src/looks/looks.json'];
  const row = { family: 'shader', ours, verdict: OLDFILE };
  const r = voidRow(root, row);
  assert.deepEqual(voidProblems(root, 'd:x', r, 'd'), []);
  assert.equal(r.verdict, undefined);
  assert.match(r.gap.reason[0], /^not judged \(4op\):/);
  assert.deepEqual(r.gap.history, [OLDFILE]);
  assert.equal(r.gap.unit, 'shader-editor');
  assert.deepEqual(voidRow(root, r), r, 'idempotent');
  assert.deepEqual(voidReason(null, r.gap.reason), r.gap.reason);
});

test('4op: a verdict made after the cut still stands', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'void-row-'));
  try {
    const rel = 'lab/w-gap-shaders/verdicts/fresh.json';
    fs.mkdirSync(path.join(tmp, path.dirname(rel)), { recursive: true });
    fs.writeFileSync(path.join(tmp, rel), JSON.stringify({ outcome: 'win',
      at: FRESH }));
    const row = { family: 'shader', ours: ['a.ts'], verdict: rel };
    assert.equal(restsOnVoid(tmp, row), false);
    assert.deepEqual(voidProblems(tmp, 'd:f', row, 'd'), []);
    assert.equal(voidRow(tmp, row), row);
    // the same file, back-dated, is void
    fs.writeFileSync(path.join(tmp, rel), JSON.stringify({ outcome: 'win',
      at: OLD }));
    assert.ok(voidProblems(tmp, 'd:f', row, 'd').length > 0);
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
});

test('4op: the shader row mover reads no verdict from before the cut',
  () => {
    assert.deepEqual(shader.latestVerdicts(), []);
    const rows = [{ family: 'shader', url: 'https://horizonx.so/x',
      gap: { reason: ['not judged (4op): void.'], unit: 'shader-editor' } }];
    assert.equal(shader.updateRows(rows, new Map()), 0);
    assert.equal(rows[0].gap.reason[0], 'not judged (4op): void.');
  });

test('4op: no catalogue row stands on a verdict before the cut', () => {
  assert.equal(voidRows(['--check']), 0);
  for (const p of ['b', 'c', 'd', 'd2', 'd3']) {
    for (const r of read(`org/horizonx-catalogue/${p}.json`)) {
      assert.equal(r.verdict, undefined, `${p}: ${r.url}`);
      assert.equal(r.gap?.verdict, undefined, `${p}: ${r.url}`);
    }
  }
});

test('4op: the props and image-effect movers read no old verdict', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'void-mv-'));
  try {
    const put = (rel, body) => {
      fs.mkdirSync(path.join(tmp, path.dirname(rel)), { recursive: true });
      fs.writeFileSync(path.join(tmp, rel), JSON.stringify(body));
    };
    const prop = 'lab/w-gap-props/verdicts/lamp--r1.json';
    put(prop, { outcome: 'win', at: OLD });
    assert.equal(propVerdict('verdicts', 'lamp', tmp), null);
    put(prop, { outcome: 'win' });
    assert.equal(propVerdict('verdicts', 'lamp', tmp), null);
    put(prop, { outcome: 'win', at: FRESH });
    assert.equal(propVerdict('verdicts', 'lamp', tmp).v.outcome, 'win');
    const fx = 'lab/w-gap-image-fx/verdicts/ink.json';
    put(fx, { rounds: [{ outcome: 'win', at: OLD }] });
    assert.equal(fxVerdict('ink', tmp), null);
    put(fx, { rounds: [{ outcome: 'win', at: OLD },
      { outcome: 'win', at: FRESH }] });
    assert.equal(fxVerdict('ink', tmp).last.outcome, 'win');
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
});

test('a pass does not count while its ruled talk is not acted on', () => {
  const pass = (more) => ({ at: CUT, outcome: 'pass',
    talk: { state: 'confirmed', stands: false, ...more } });
  for (const counts of [verdictCounts, c.marketingVerdictCounts]) {
    assert.equal(counts(pass()), false);
    assert.equal(counts(pass({ acted: true })), true);
  }
});
