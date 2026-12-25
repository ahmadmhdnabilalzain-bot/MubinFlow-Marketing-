// What every message between agents must hold (org/talk-content.json):
// one without its kind's points is sent back with the reason whole.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { askOf, CONTENT, fullAsk, holes, pointsOf, shapeOf }
  from './lib/talk-content.mjs';

const fill = (points) => Object.fromEntries(points.map((p) =>
  [p.id, p.as ? 'None: every point of the task is met.'
    : `Stated in full: ${p.holds}.`]));

/** A message of `kind` with every point in it. */
function full(kind) {
  const k = CONTENT.kinds[kind];
  return { ...fill(pointsOf(kind)),
    ...k.each && { [k.each.field]: [fill(k.each.points)] } };
}

const idsOf = (kind) => [...pointsOf(kind).map((p) => p.id),
  ...CONTENT.kinds[kind].each?.points.map((p) => p.id) ?? []];

for (const kind of Object.keys(CONTENT.kinds)) {
  test(`${kind}: whole it passes; any point left out is named`, () => {
    assert.deepEqual(holes(kind, full(kind)), []);
    for (const id of idsOf(kind)) {
      const msg = full(kind);
      const each = CONTENT.kinds[kind].each;
      const at = id in msg ? msg : msg[each.field][0];
      delete at[id];
      assert.equal(holes(kind, msg).length, 1, `${kind}.${id}`);
    }
  });

  test(`${kind}: the shape asks for every point, and no other`, () => {
    const shape = shapeOf(kind);
    const each = CONTENT.kinds[kind].each;
    assert.deepEqual(shape.required, [...pointsOf(kind).map((p) => p.id),
      ...each ? [each.field] : []]);
    assert.equal(shape.additionalProperties, false);
    for (const id of idsOf(kind)) assert.ok(askOf(kind).includes(id), id);
  });
}

const WISHES = { words: 'Make the copy stronger.',
  pictures: 'More luxurious, please.', film: 'Make it more dynamic.',
  page: 'Simpler.', plan: 'Sharper plan.', budget: 'Spend it smarter.',
  figures: 'Make the numbers clearer.' };

test('a vague wish is no message, in any craft', () => {
  for (const [craft, wish] of Object.entries(WISHES)) {
    assert.ok(holes('change', wish).length, craft);
    assert.ok(holes('change', { ...full('change'),
      changes: [{ becomes: wish }] }).length >= 4, craft);
  }
});

test('empty, none and as above need their reason', () => {
  for (const nothing of ['', '  ', 'none', 'None.', 'N/A', 'as above']) {
    assert.equal(holes('task', { ...full('task'), open: nothing }).length, 1,
      JSON.stringify(nothing));
  }
  assert.deepEqual(holes('task', { ...full('task'),
    open: 'None: the client settled every point on the call.' }), []);
});

test('a condition of an approval is a change asked in full', () => {
  const msg = { ...full('approval'), conditions: [{ becomes: 'Bigger.' }] };
  assert.ok(holes('approval', msg).length >= 4);
  msg.conditions = [fill(CONTENT.kinds.change.each.points)];
  assert.deepEqual(holes('approval', msg), []);
});

test('each question asked gets its own answer', () => {
  assert.equal(holes('answer', full('answer'), { questions: 2 }).length, 1);
});

test('the door sends it back with the whole reason until it is full',
  async () => {
    const asked = [];
    const replies = ['More luxurious.', JSON.stringify(full('change'))];
    const got = await fullAsk(async (task) => {
      asked.push(task);
      return replies.shift();
    }, 'change', 'Say what to change.');
    assert.deepEqual(got.message, full('change'));
    for (const why of holes('change', 'More luxurious.')) {
      assert.ok(asked[1].includes(why), why);
    }
  });

test('never full: nothing passes, and the reason is kept whole', async () => {
  const got = await fullAsk(async () => 'Simpler.', 'change', 'Change?');
  assert.equal(got.message, undefined);
  assert.deepEqual(got.holes, holes('change', 'Simpler.'));
});
