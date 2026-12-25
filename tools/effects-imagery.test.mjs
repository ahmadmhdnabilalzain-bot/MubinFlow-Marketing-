// The imagery of the effects that lost the beat check (LEDGER 4ns, 4nt,
// 4na): the art direction of each set, the cap, and the re-judge rule
// (a win holds only if every run wins and no median falls below the
// rival's). Plant a fault in effects-imagery*.mjs and these fail.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CAP_USD, ENVS, SETS, parseArgs, promptOf, ART }
  from './effects-imagery.mjs';
import { ahead, holds, median, medians, JUDGE_CAP_USD, parseArgs as judgeArgs }
  from './effects-imagery-judge.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');

test('4ns: each set is twelve pictures held to one palette', () => {
  for (const [name, set] of Object.entries(SETS)) {
    assert.equal(set.subjects.length, 12, name);
    for (let i = 0; i < 12; i++) {
      assert.match(promptOf(name, i), /Strict palette/, `${name} ${i}`);
    }
  }
});

test('4na: no picture asks for text, people, a logo or an interface', () => {
  for (const name of Object.keys(SETS)) {
    const p = promptOf(name, 0);
    for (const w of ['no text', 'no logos', 'no people', 'no watermark',
      'no screenshots or interfaces']) assert.ok(p.includes(w), w);
  }
  for (const e of Object.values(ENVS)) assert.match(e, /no objects/);
});

test('4na: the picture cap is USD 5 and the judge cap USD 10', () => {
  assert.equal(CAP_USD, 5);
  assert.equal(JUDGE_CAP_USD, 10);
});

test('4na: arguments are checked, a wrong set or flag throws', () => {
  assert.throws(() => parseArgs(['--set', 'nope']));
  assert.throws(() => parseArgs(['--env', 'nope']));
  assert.throws(() => parseArgs(['--wat']));
  assert.throws(() => judgeArgs(['--wat']));
  assert.equal(judgeArgs(['--runs', '3',
    '--said', 'what I made']).runs, 3);
});

const run = (outcome, ours, rival, at = '2026-12-18T09:00:00.000Z') => ({
  outcome, at, ours: { colour: ours }, rivalScores: { colour: rival },
  oursOriginality: ours, rivalOriginality: rival });

test('4nt: a win holds only when every run wins', () => {
  assert.equal(holds([run('win', 7, 6), run('win', 7, 6),
    run('win', 7, 6)]), true);
  assert.equal(holds([run('win', 7, 6), run('lose', 5, 6),
    run('win', 7, 6)]), false);
});

test('4op: a win made before the cut, or undated, does not hold', () => {
  const old = '2026-12-18T02:59:00.000Z';
  assert.equal(holds([run('win', 7, 6, old), run('win', 7, 6, old),
    run('win', 7, 6, old)]), false);
  assert.equal(holds([run('win', 7, 6), run('win', 7, 6),
    run('win', 7, 6, null)]), false);
});

test('4nt: a win does not hold if a median falls below the rival', () => {
  // all three runs say win but the medians say the rival is ahead
  assert.equal(holds([run('win', 6, 7), run('win', 6, 7),
    run('win', 6, 7)]), false);
});

test('4nt: ahead means no median of ours below the rival', () => {
  assert.equal(ahead([run('lose', 7, 6), run('lose', 7, 6),
    run('lose', 5, 6)]), true);
  assert.equal(ahead([run('win', 5, 6), run('win', 5, 6),
    run('win', 9, 6)]), false);
});

test('4nt: medians are per aspect, of the middle run', () => {
  assert.equal(median([3, 9, 5]), 5);
  assert.equal(median([4, 6]), 5);
  assert.equal(median([null, null]), null);
  const m = medians([run('win', 5, 1), run('win', 9, 2),
    run('win', 6, 3)]);
  assert.equal(m.ours.colour, 6);
  assert.equal(m.rival.colour, 2);
});

test('4nt: the lost pairs are the ten that lost round five', () => {
  const lost = JSON.parse(fs.readFileSync(path.join(ROOT,
    'lab/w-effects-imagery/lost-pairs.json'), 'utf8'))
    .filter((p) => !p.guard);
  const v = JSON.parse(fs.readFileSync(path.join(ROOT,
    'org/effects-verdicts.json'), 'utf8')).verdicts;
  const key = (e, r, p) => `${e}|${r}|${p}`;
  const lose5 = v.filter((x) => x.round === 5 && x.outcome === 'lose')
    .map((x) => key(x.effect, x.rival.id, x.rival.piece)).sort();
  assert.deepEqual(lost.map((p) => key(p.effect, p.rival, p.piece)).sort(),
    lose5);
});

test('4ns: the picture folders hold what the demos name', () => {
  for (const [name, n] of [['cobalt', 12], ['iris', 12]]) {
    const dir = path.join(ART, `art-${name}`);
    const got = fs.readdirSync(dir).filter((f) => f.endsWith('.jpg'));
    assert.equal(got.length, n, name);
  }
  for (const e of Object.keys(ENVS)) {
    assert.ok(fs.existsSync(path.join(ART, `env-${e}.jpg`)), e);
  }
});
