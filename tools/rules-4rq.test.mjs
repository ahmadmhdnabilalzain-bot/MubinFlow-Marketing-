// LEDGER 4rq: after the second set there is no third; the client asks
// to adjust one concept of either set instead. The adjustment keeps its
// concept id, is not a revision round, and is not held to distinctness
// (which is between sets).
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  adjustDocProblems, adjustedIds, roundsUsed, SECOND_REFUSED,
} from './lib/concept-more.mjs';
import { amendProblems } from './lib/visual-flow-amend.mjs';
import { conceptDistinctFaults } from './lib/concept-gates.mjs';
import { conceptFingerprint } from './lib/step-loop.mjs';
import { distinctOf } from './lib/concept-testkit.mjs';
import { JUDGE_MODEL } from './lib/concept-distinct-judge.mjs';

const SET = { kind: 'concept-set', action: 'add' };
const ADJ = (id, to = 'make the headline calmer') => ({
  kind: 'concept-adjust', action: 'change', name: id, to });
const five = () => ['a', 'b', 'c', 'd', 'e'].map((w, i) => {
  const c = { id: `c${i}`, status: 'approved', headline: `h ${w}`,
    centralIdea: `i ${w}`, layout: [w] };
  return { ...c, distinct: distinctOf(c, i) };
});
const order = (...changes) => ({ amendments: changes.map((c) => ({
  said: 's', changes: [c] })) });

test('4rq: a third set is refused, and the refusal says what to do', () => {
  const had = order(SET);
  const r = amendProblems('s', 'b', [SET], had).join();
  assert.match(r, /there is no third set/);
  assert.match(r, /which one concept to adjust/);
  assert.equal(SECOND_REFUSED.includes('no third set'), true);
});

test('4rq: an adjustment of one concept is accepted, alone, not a round',
  () => {
  const had = order(SET);
  assert.deepEqual(amendProblems('s', 'b', [ADJ('c2')], had), []);
  assert.match(amendProblems('s', 'b', [ADJ('c2'), ADJ('c3')], had).join(),
    /filed alone/);
  assert.match(amendProblems('s', 'b', [{ ...ADJ('c2'), to: '' }], had)
    .join(), /\(\"to\"\)|"to"/);
  assert.match(amendProblems('s', 'b', [ADJ('two words')], had).join(),
    /by its id/);
  const both = order(SET, ADJ('c2'), ADJ('c3'));
  assert.equal(roundsUsed(both), 0, 'neither is a round');
  assert.deepEqual(adjustedIds(both), ['c2', 'c3']);
});

test('4rq: the adjusted concept keeps its id, in either set', () => {
  const o = order(ADJ('c2'), ADJ('old1'));
  const body = { landingConcepts: five(), earlierSets: [[{ id: 'old1' }]] };
  assert.deepEqual(adjustDocProblems(o, body), []);
  const lost = { landingConcepts: five().filter((c) => c.id !== 'c2'),
    earlierSets: [[{ id: 'old1' }]] };
  assert.match(adjustDocProblems(o, lost).join(), /concept c2: it keeps/);
});

test('4rq: distinctness applies between sets, not to an adjustment',
  () => {
    const set = five();
    // the adjusted concept now shares a world with another
    set[1].distinct.visualWorld = set[0].distinct.visualWorld;
    const doc = { landingConcepts: set,
      conceptReview: { job: 'agency-only', distinct: 'j.json' } };
    const rec = { model: JUDGE_MODEL, costUsd: 0.01,
      fingerprint: conceptFingerprint(five()),
      pairs: set.flatMap((a, i) => set.slice(i + 1).map((b) => ({
        a: a.id, b: b.id, difference: 9 }))) };
    const read = (f) => (f === 'j.json' ? JSON.stringify(rec) : null);
    assert.match(conceptDistinctFaults({}, doc, read).join(),
      /share the visual world/);
    assert.deepEqual(conceptDistinctFaults(order(ADJ('c1')), doc, read),
      [], 'the adjusted concept is not compared; the file is not stale');
  });

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const tool = path.join(root, 'tools/visual-flow.mjs');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rules-4rq-'));
const flow = (...a) => spawnSync('node', [tool, ...a], { encoding: 'utf8' });
let n = 0;
const put = (v) => {
  const f = path.join(dir, `f${n += 1}.json`);
  fs.writeFileSync(f, typeof v === 'string' ? v : JSON.stringify(v));
  return f;
};

test('4rq: through the flow, on a scratch order: second set, a refused '
  + 'third, an adjustment filed', () => {
  const file = path.join(dir, 'o', 'order.json');
  fs.mkdirSync(path.dirname(file));
  const r0 = flow('init', file, '--job', 'agency-only', '--stand-in-brief',
    put('# a written brief'), '--sector', 'consultancy',
    '--languages', 'en,ar');
  assert.equal(r0.status, 0, r0.stdout + r0.stderr);
  const amend = (said, c) => flow('amend', file, '--said', said, '--by',
    'Client', '--changes', put({ changes: [c] }));
  assert.equal(amend('none of these', SET).status, 0);
  const third = amend('none again', SET);
  assert.notEqual(third.status, 0);
  assert.match(third.stdout + third.stderr, /no third set/);
  const adj = amend('the second one, but calmer', ADJ('c2'));
  assert.equal(adj.status, 0, adj.stdout + adj.stderr);
  const o = JSON.parse(fs.readFileSync(file, 'utf8'));
  assert.equal(o.amendments.length, 2, 'the refused third changed nothing');
  assert.deepEqual(o.amendments[1].changes[0], ADJ('c2'));
  assert.equal(o.amendments[1].said, 'the second one, but calmer');
  assert.equal(roundsUsed(o), 0);
});

test('4rq: the judge on the command line is paid and needs --paid', () => {
  const doc = put({ body: { landingConcepts: five() } });
  const cli = path.join(root, 'tools/concept-distinct.mjs');
  const r = spawnSync('node', [cli, '--doc', doc, '--judge', '--job', 'J',
    '--out', path.join(dir, 'x.json')], { encoding: 'utf8' });
  assert.notEqual(r.status, 0);
  assert.match(r.stdout + r.stderr, /add --paid to run it/);
  assert.equal(fs.existsSync(path.join(dir, 'x.json')), false);
  const free = spawnSync('node', [cli, '--doc', doc], { encoding: 'utf8' });
  assert.equal(free.status, 0, free.stdout + free.stderr);
  assert.match(free.stdout, /PASS/);
});
