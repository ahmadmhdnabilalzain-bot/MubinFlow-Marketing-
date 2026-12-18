// Tests for the pair judges of the prop and scene libraries: the answer
// form, blind order, wrapping, and the win rule (code, not the judge).
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  judgePair, judgeTask, outcomeOf, parseAnswer, parseArgs, wrapLines,
} from './props-judge.mjs';
import { cardClip, parseArgs as sceneArgs } from './scenes-judge.mjs';

const side = (n, r = 'ok', whole = true) => ({ colour: n, layout: n,
  imagery: n, originality: n, reason: r, whole });
const answer = (a, b) =>
  JSON.stringify({ A: a, B: b, verdict: 'A is better.' });
const CRIT = ['type', 'colour', 'layout', 'navigation', 'imagery', 'motion',
  'interaction', 'clarity', 'speed', 'phone'];
// the rule of marketingFloorCompare in short: a fall when ours < theirs
const compare = (o, [t], orig) => {
  const falls = ['colour', 'layout', 'imagery'].filter((c) => o[c] < t[c])
    .map((c) => ({ criterion: c, ours: o[c], floor: t[c] }));
  if (orig.ours < orig.floor[0]) {
    falls.push({ criterion: 'originality', ours: orig.ours,
      floor: orig.floor[0] });
  }
  return { falls, oursOverall: o.colour };
};
const deps = (order, text) => ({ ask: async () => ({ text, model: 'm',
  costUsd: 0.1 }), compare, criteria: CRIT, shuffle: () => order, id: 'x',
round: 1, now: () => 'now' });
const pics = [new Uint8Array([1]), new Uint8Array([2])];

test('the task names both files and the points', () => {
  const t = judgeTask({ A: 'A-view1.jpg', B: 'B-view1.jpg' }, 'a crate');
  assert.match(t, /A: A-view1\.jpg\. B: B-view1\.jpg/);
  for (const p of ['colour', 'layout', 'imagery', 'originality']) {
    assert.match(t, new RegExp(p));
  }
});

test('an answer with a score out of range or no reason is refused', () => {
  assert.throws(() => parseAnswer(answer(side(11), side(5))), /A\.colour/);
  assert.throws(() => parseAnswer(answer(side(5, ' '), side(5))),
    /A has no reason/);
  assert.throws(() => parseAnswer('no json here'), /no scores/);
  assert.throws(() => parseAnswer(answer({ ...side(5), whole: 'yes' },
    side(5))), /A\.whole is missing/);
  assert.equal(parseAnswer(answer(side(5), side(6))).B.colour, 6);
});

test('ours is read from the letter it was shown under', async () => {
  const a = answer(side(2), side(9));
  const first = await judgePair(deps(['ours', 'rival'], a), ...pics, 'a');
  assert.equal(first.ours.colour, 2);
  const second = await judgePair(deps(['rival', 'ours'], a), ...pics, 'a');
  assert.equal(second.ours.colour, 9);
  assert.equal(second.outcome, 'win');
});

test('ours loses when any point or the originality is short', async () => {
  const a = { ...side(7), originality: 4 };
  const v = await judgePair(deps(['ours', 'rival'], answer(a, side(7))),
    ...pics, 'a');
  assert.equal(v.outcome, 'lose');
  assert.deepEqual(v.falls.map((f) => f.criterion), ['originality']);
});

test('a cropped rival picture voids the pair, never a win', async () => {
  const a = answer(side(9), side(1, 'cut off', false));
  const v = await judgePair(deps(['ours', 'rival'], a), ...pics, 'a');
  assert.equal(v.outcome, 'void');
  assert.equal(outcomeOf([], false), 'void');
  assert.equal(outcomeOf([], true), 'win');
  assert.equal(outcomeOf([{}], true), 'lose');
});

test('a reason is wrapped to lines of at most 70 characters', () => {
  const lines = wrapLines('word '.repeat(60));
  assert.ok(lines.length > 2);
  assert.ok(lines.every((l) => l.length <= 70));
});

test('arguments: the prop and the scene are named', () => {
  assert.throws(() => parseArgs([]), /--id names the prop/);
  assert.throws(() => sceneArgs(['--round', '2']), /--id names the scene/);
  assert.equal(parseArgs(['--id', 'a', '--round', '2']).round, 2);
});

test('the newest card clip is chosen, and none is an error', () => {
  const l = ['lab/w-hx-b/shots/s/s-card-v1.mp4',
    'lab/w-hx-b/shots/s/s-card-v2.mp4', 'lab/w-hx-b/shots/t/t-card-v1.mp4'];
  assert.equal(cardClip('s', l), 'lab/w-hx-b/shots/s/s-card-v2.mp4');
  assert.throws(() => cardClip('u', l), /no card clip held/);
  const h = ['lab/w-hx-b/shots/p/p-preview-hero.mp4',
    'lab/w-hx-b/shots/p/p-preview-thumb.mp4'];
  assert.equal(cardClip('p', h), 'lab/w-hx-b/shots/p/p-preview-hero.mp4');
});
