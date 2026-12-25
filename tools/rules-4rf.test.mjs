// LEDGER 4rf: the five concepts are totally different (idea, story,
// structure, visual world), not one design in another layout, font or
// colour; a blind pairwise judge rates each pair; if the client likes
// none, one more set of five is made, once, and is not a revision round.
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  distinctProblems, DISTINCT_NOTE, pairProblems,
} from './lib/concept-distinct.mjs';
import {
  DISTINCT_BAR, judgeProblems, judgeSet, JUDGE_MODEL, pairTask,
  parseDifference,
} from './lib/concept-distinct-judge.mjs';
import {
  moreSetDocProblems, moreSetProblems, moreSetsOf, roundsUsed,
  SECOND_REFUSED,
} from './lib/concept-more.mjs';
import { conceptDistinctFaults } from './lib/concept-gates.mjs';
import { conceptFingerprint } from './lib/step-loop.mjs';
import { distinctOf } from './lib/concept-testkit.mjs';
import { makerShared } from './lib/make-concept.mjs';
import { createTask } from './lib/create-pass.mjs';
import { amendProblems } from './lib/visual-flow-amend.mjs';

const W = ['alpha', 'bravo', 'cedar', 'delta', 'ember'];
/** Five different concepts, each its own world. */
const five = () => W.map((w, i) => { const c = { id: `c${i}`,
  status: 'approved', headline: `h ${w}`, centralIdea: `i ${w}`,
  message: `m ${w}`, lookAndFeel: `l ${w}`, heroTreatment: `t ${w}`,
  layout: [`a ${w}`, 'b', 'c'] };
return { ...c, distinct: distinctOf(c, i) }; });
const ids = (p) => p.join('\n');
const judged = (set, d = 9) => ({ model: JUDGE_MODEL, costUsd: 0.05,
  fingerprint: conceptFingerprint(set),
  pairs: set.flatMap((a, i) => set.slice(i + 1).map((b) => ({ a: a.id,
    b: b.id, difference: typeof d === 'function' ? d(a, b) : d,
    reason: 'unlike' }))) });
const reader = (rec) => (f) => (f === 'j.json' && rec ? JSON.stringify(rec)
  : null);
const body = (set, extra = {}) => ({ landingConcepts: set,
  conceptReview: { job: 'agency-only', distinct: 'j.json' }, ...extra });

test('4rf: a set of five different ideas passes', () => {
  const set = five();
  assert.deepEqual(distinctProblems(set), []);
  assert.deepEqual(conceptDistinctFaults({}, body(set),
    reader(judged(set))), []);
});

test('4rf: a set whose concepts differ only in layout, font or colour '
  + 'is refused', () => {
  const same = five().map((c, i) => ({ ...c, distinct: {
    ...five()[0].distinct, name: `Name ${W[i]} only`,
    differsFrom: `A different layout ${W[i]}, font and palette` },
  layout: [`row ${W[i]}`, 'x', 'y'], type: { families: `Font ${i}` },
  palette: [`11${i}${i}22`, '334455'] }));
  const out = ids(distinctProblems(same));
  assert.match(out, /concepts c0, c1: .*share the big idea/);
  assert.match(out, /share the structure "single-screen"/);
  assert.match(out, /share the visual world "photography"/);
  assert.match(out, /share the hero device "photograph"/);
  const gate = ids(conceptDistinctFaults({}, body(same), reader(null)));
  assert.match(gate, /not one concept in another layout, font or colour/);
});

test('4rf: planted violations are each caught', () => {
  const at = (k, v, o = {}) => { const s = five();
    s[1].distinct = { ...s[1].distinct, [k]: v, ...o };
    return ids(distinctProblems(s)); };
  const d0 = five()[0].distinct;
  assert.match(at('idea', d0.idea.toUpperCase() + '!'), /share the big idea/);
  assert.match(at('idea', `${d0.idea} today`), /share the big idea/);
  assert.match(at('story', d0.story), /share the story/);
  assert.match(at('structure', d0.structure), /share the structure/);
  assert.match(at('visualWorld', d0.visualWorld), /share the visual world/);
  assert.match(at('heroDevice', d0.heroDevice), /share the hero device/);
  assert.match(at('name', d0.name), /share the name/);
  assert.match(at('visualWorld', 'watercolour'), /not one of photography/);
  assert.equal(at('differsFrom', 'Different'), '');
  assert.match(at('differsFrom', ''), /differsFrom is empty/);
  assert.match(at('idea', ''), /distinct\.idea is empty/);
  const s = five();
  delete s[2].distinct;
  assert.match(ids(distinctProblems(s)), /concept c2: no `distinct`/);
  // the same palette family alone is not the fault; the idea is
  const p = five();
  p[1].distinct.paletteFamily = p[0].distinct.paletteFamily;
  assert.deepEqual(distinctProblems(p), []);
  assert.deepEqual(pairProblems(five()[0], five()[1]), []);
});

test('4rf: the judge is blind, rates every pair, and the bar is the '
  + 'code\'s', async () => {
  const set = five();
  const seen = [];
  const ask = async (q) => { seen.push(q);
    return { text: '{"difference": 8, "reason": "unlike"}', costUsd: 0.01 }; };
  const rec = await judgeSet(set, ask);
  assert.equal(seen.length, 10);
  // the seat's model as the org gives it, never a name typed here
  const seat = JSON.parse(fs.readFileSync(new URL('../org/runtime.json',
    import.meta.url), 'utf8')).models['marketing-strategist'];
  assert.equal(JUDGE_MODEL, seat);
  assert.ok(seen.every((q) => q.model === seat));
  assert.ok(seen.every((q) => !/"id"|c\d\b|Velvet|Copper|name/.test(q.task)),
    'no id, no name reaches the judge');
  assert.notEqual(pairTask(set[0], set[1], false),
    pairTask(set[0], set[1], true), 'the order is shuffled');
  assert.equal(rec.pairs.length, 10);
  assert.deepEqual(judgeProblems('j.json', reader({ ...rec,
    fingerprint: conceptFingerprint(set) }), set,
  conceptFingerprint(set)), []);
  assert.throws(() => parseDifference('no scores'), /no rating/);
  assert.throws(() => parseDifference('{"difference": 12}'), /0 to 10/);
});

test('4rf: a pair the judge rates under the bar is sent back to be '
  + 'remade; a missing, stale or short record is refused', () => {
  const set = five();
  const low = judged(set, (a, b) => (a.id === 'c0' && b.id === 'c3'
    ? DISTINCT_BAR - 1 : 9));
  const out = ids(conceptDistinctFaults({}, body(set), reader(low)));
  assert.match(out, /concepts c0, c3: the judge rates the difference 6 of 10/);
  assert.match(out, /remake one/);
  assert.doesNotMatch(out, /c0, c1/);
  assert.match(ids(conceptDistinctFaults({}, body(set), reader(null))),
    /does not exist/);
  const none = { landingConcepts: set, conceptReview: { job: 'client' } };
  assert.match(ids(conceptDistinctFaults({}, none)), /is not recorded/);
  const stale = { ...judged(set), fingerprint: 'x' };
  assert.match(ids(conceptDistinctFaults({}, body(set), reader(stale))),
    /other concepts than these five/);
  const short = judged(set);
  short.pairs.pop();
  assert.match(ids(conceptDistinctFaults({}, body(set), reader(short))),
    /is not rated/);
  const cheat = judged(set, 9);
  cheat.bar = 0;
  cheat.pairs[0].difference = 2;
  assert.match(ids(conceptDistinctFaults({}, body(set), reader(cheat))),
    /rates the difference 2 of 10/);
  const wrong = { ...judged(set), model: 'claude-opus-5-5' };
  assert.match(ids(conceptDistinctFaults({}, body(set), reader(wrong))),
    /was not made by/);
});

test('4rf: the makers are told up front, in the idea-first way', () => {
  assert.match(DISTINCT_NOTE, /big idea, story, page structure and visual/);
  assert.match(DISTINCT_NOTE, /Name each concept by its idea/);
  assert.match(DISTINCT_NOTE, /differsFrom/);
  const shared = makerShared('S', { client: 'x', job: 'agency-only' }, [], 0,
    'b.json', 'none', 'd.json');
  assert.match(shared, /Distinctness rule/);
  assert.match(shared, /"distinct":"d\.json"/);
  const task = createTask({ vision: 'v', leaders: 'l', study: 's',
    brief: 'b' });
  assert.match(task, /big idea, story, page structure and visual world/);
  assert.match(task, /differsFrom/);
});

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rules-4rf-'));
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const tool = path.join(root, 'tools/visual-flow.mjs');
const flow = (...a) => spawnSync('node', [tool, ...a], { encoding: 'utf8' });
let n = 0;
const put = (v) => {
  const f = path.join(dir, `f${n += 1}.json`);
  fs.writeFileSync(f, typeof v === 'string' ? v : JSON.stringify(v));
  return f;
};
const MORE = { changes: [{ kind: 'concept-set', action: 'add' }] };

test('4rf: one more set of five, never two, not counted as a round',
  () => {
    const file = path.join(dir, 'o', 'order.json');
    fs.mkdirSync(path.dirname(file));
    const r0 = flow('init', file, '--job', 'agency-only',
      '--stand-in-brief', put('# a written brief'), '--sector',
      'consultancy', '--languages', 'en,ar');
    assert.equal(r0.status, 0, r0.stdout + r0.stderr);
    const ask = (said) => flow('amend', file, '--said', said, '--by',
      'Client', '--changes', put(MORE));
    const a = ask('None of these; please make another five');
    assert.equal(a.status, 0, a.stdout + a.stderr);
    const order = JSON.parse(fs.readFileSync(file, 'utf8'));
    assert.equal(order.amendments.length, 1);
    assert.equal(order.amendments[0].said,
      'None of these; please make another five', 'words verbatim');
    assert.deepEqual(order.amendments[0].changes[0], { kind: 'concept-set',
      action: 'add', name: 'another set of five' });
    assert.equal(moreSetsOf(order).length, 1);
    assert.equal(roundsUsed(order), 0, 'not a revision round');
    const b = ask('Still none, one more please');
    assert.notEqual(b.status, 0);
    assert.match(b.stdout + b.stderr, /A second more set is not available/);
    const after = JSON.parse(fs.readFileSync(file, 'utf8'));
    assert.equal(after.amendments.length, 1, 'the second changed nothing');
  });

test('4rf: the request is a plain add, filed alone; a round is a round',
  () => {
    const order = { amendments: [] };
    const set = { kind: 'concept-set', action: 'add' };
    assert.deepEqual(amendProblems('s', 'b', [set], order), []);
    assert.match(amendProblems('s', 'b', [{ ...set, action: 'remove' }],
      order).join(), /is an "add"/);
    assert.match(amendProblems('s', 'b', [set, { kind: 'page',
      action: 'keep', name: 'Home' }], order).join(), /filed alone/);
    assert.match(amendProblems('s', 'b', [set, set], order).join(),
      new RegExp(SECOND_REFUSED.slice(0, 30)));
    const held = { amendments: [{ said: 's', changes: [set] },
      { said: 't', changes: [{ kind: 'page', action: 'keep',
        name: 'Home' }] }] };
    assert.equal(roundsUsed(held), 1, 'only the page change is a round');
    assert.deepEqual(moreSetProblems(held, [{ kind: 'page',
      action: 'keep', name: 'Home' }]), []);
    assert.match(moreSetProblems(held, [set]).join(), /second more set/);
  });

test('4rf: the extra five also differ from the first five', () => {
  const first = five().slice(0, 5);
  const second = five().map((c, i) => ({ ...c, id: `m${i}`,
    distinct: { ...c.distinct, idea: ['tides of copper wire',
      'a lighthouse of ledgers', 'ink that grows roots',
      'folded paper cities', 'a choir of calculators'][i],
    story: ['sail out, read the stars, return richer',
      'climb, signal, guide every ship home',
      'sow words, wait, gather a forest of pages',
      'unfold a block, wander streets, find the door',
      'tune each voice, then hear one chord'][i],
    name: `Fresh ${W[i]}`, visualWorld: five()[4 - i].distinct
      .visualWorld } }));
  const earlier = first.map(({ id, headline, centralIdea, distinct }) =>
    ({ id, headline, centralIdea, distinct }));
  const order = { amendments: [{ said: 's', changes: [{ kind:
    'concept-set', action: 'add', name: 'another set of five' }] }] };
  const doc = (e) => body(second, e === undefined ? {} : { earlierSets:
    [e] });
  const rec = judged(second);
  const bad = ids(conceptDistinctFaults(order, doc(earlier), reader(rec)));
  assert.match(bad, /\(the first set\)/);
  assert.match(bad, /share the visual world/);
  // a doc that does not carry the first set cannot be compared: refused
  assert.match(ids(moreSetDocProblems(order, doc())),
    /holds the first set \(`earlierSets`\)/);
  const clean = second.map((c, i) => ({ ...c, distinct: { ...c.distinct,
    visualWorld: ['collage', 'editorial-print', 'generative-abstract',
      'data-ui', 'film'][i], structure: ['grid-index', 'interactive-tool',
      'chaptered-sections', 'timeline', 'stacked-cards'][i],
    heroDevice: ['collage', 'map-or-diagram', 'video', 'interactive-demo',
      'live-product-ui'][i] } }));
  assert.deepEqual(conceptDistinctFaults(order, body(clean, { earlierSets:
    [earlier] }), reader(judged(clean))), []);
});

test('4rf: the judge\'s ten calls run together, so it adds about one '
  + 'call\'s time, not ten', async () => {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const ask = async () => { await wait(150);
    return { text: '{"difference": 9}', costUsd: 0.01 }; };
  const t0 = Date.now();
  const rec = await judgeSet(five(), ask);
  const ms = Date.now() - t0;
  assert.equal(rec.pairs.length, 10);
  assert.ok(ms < 700, `ten 150 ms calls took ${ms} ms, not 1500`);
  assert.ok(Math.abs(rec.costUsd - 0.1) < 1e-9);
});
