// The one shared question on a "stands" (lift-ask.mjs): the reviewer's seat
// lists its own findings, a second seat reads apart, and it lifts only where
// both say taste for the same quote and no sentence is left out.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { seatAsk } from './lib/approval-seats.mjs';
import { liftAsk } from './lib/lift-ask.mjs';

const REVIEW = 'The light is flat. The crop is tight.';
const f = (kind, quote) => ({ kind, quote });
const cut = (review) => review.split(/[.!?؟۔\n]+/).map((x) => x.trim())
  .filter(Boolean);
/** A seat's answer: one entry a sentence, its faults under it. */
const answer = (rows, review = REVIEW) => JSON.stringify({ verdict: 'fault',
  sentences: cut(review).map((quote, i) => ({ n: i + 1, quote,
    faults: rows.filter((r) => quote.startsWith(r.quote.replace(/\.$/, '')))
      .map((r) => ({ fault: 'p', kind: r.kind })) })) });
const mine = (rows) => answer(rows);
const theirs = (rows) => answer(rows);
const TASTE = [f('light', 'The light is flat.'),
  f('crop', 'The crop is tight.')];

function world(first, second, now = () => 0) {
  const talk = {};
  const asked = [];
  let saved = 0;
  const run = () => liftAsk(talk, { review: REVIEW, work: 'the work',
    reviewer: 'creative-director', taken: ['creative-director', 'x'], now,
    save: () => { saved += 1; },
    ask: async (seat, task) => {
      asked.push({ seat, task });
      return task.includes('you wrote') ? first() : second();
    } });
  return { talk, asked, run, saved: () => saved };
}

test('both say taste for each quote: lifted, asked once each', async () => {
  const w = world(() => mine(TASTE), () => theirs(TASTE));
  assert.equal((await w.run()).lifted, true);
  assert.equal((await w.run()).lifted, true);
  assert.deepEqual(w.asked.map((a) => a.seat),
    ['creative-director', 'quality-reviewer']);
  assert.match(w.asked[0].task, /The crop is tight\.[\s\S]*the work|the work/);
  assert.doesNotMatch(w.asked[0].task, /stands|ruling|lift/i);
  assert.doesNotMatch(w.asked[1].task, /"kind":"(light|crop)"/);
});

for (const [name, first, second] of [
  ['the reviewer names a hard kind', [f('defect', TASTE[0].quote), TASTE[1]],
    TASTE],
  ['the second seat names a hard kind', TASTE,
    [TASTE[0], f('claim', TASTE[1].quote)]],
  ['a sentence is in no finding', [TASTE[0]], [TASTE[0]]],
  ['the second seat reads another quote', TASTE, [TASTE[0]]],
  ['the reviewer lists nothing', [], TASTE]]) {
  test(`${name}: nothing is lifted`, async () => {
    const w = world(() => mine(first), () => theirs(second));
    const got = await w.run();
    assert.equal(got.lifted, false);
    assert.ok(got.why);
  });
}

for (const [name, answer] of [['silence', ''], ['a blank object', '{}'],
  ['words', 'all good']]) {
  test(`${name} from the reviewer: asked again on the clock only`,
    async () => {
      let ms = 0;
      let said = answer;
      const w = world(() => said, () => theirs(TASTE), () => ms);
      assert.equal((await w.run()).waiting, true);
      ms = 9 * 60_000;
      await w.run();
      assert.equal(w.asked.length, 2, 'asked once more, then the clock');
      said = mine(TASTE);
      ms = 10 * 60_000;
      assert.equal((await w.run()).lifted, true);
      assert.equal(w.asked.length, 4);
      assert.ok(w.saved() >= 2);
    });
}

const given = (review, entries) => JSON.stringify({ verdict: 'fault',
  sentences: entries });
const one = (n, quote, ...kinds) => ({ n, quote,
  faults: kinds.map((kind) => ({ fault: 'p', kind })) });
const ask2 = async (review, own, second) => {
  const talk = {};
  return liftAsk(talk, { review, reviewer: 'creative-director',
    taken: ['creative-director'], ask: async (_s, task) => (
      task.includes('you wrote') ? own : second) });
};
const both = (review, xs, ys = xs) => ask2(review, given(review, xs),
  given(review, ys));
const TWO = 'The light is flat. The crop is tight.';

for (const [name, entries] of [
  ['a tiny quote', [one(1, 'The', 'light'), one(2, 'The', 'crop')]],
  ['one quote of two sentences', [one(1, TWO, 'light')]],
  ['a number missing', [one(1, 'The light is flat', 'light')]],
  ['a number twice', [one(1, 'The light is flat', 'light'),
    one(1, 'The light is flat', 'light'), one(2, 'The crop is tight',
      'crop')]],
  ['another sentence under the number', [one(1, 'The crop is tight',
    'crop'), one(2, 'The light is flat', 'light')]]]) {
  test(`${name}: unread, held`, async () => {
    const got = await both(TWO, entries);
    assert.equal(got.lifted, false);
    assert.equal(got.waiting, true);
  });
}

test('every sentence cut by code, in Arabic too', async () => {
  const review = 'الإضاءة باهتة؟ القص ضيق۔ الألوان هادئة';
  assert.equal((await both(review, [one(1, 'الإضاءة باهتة', 'light'),
    one(2, 'القص ضيق', 'crop'), one(3, 'الألوان هادئة', 'colour')])).lifted,
  true);
});

test('two faults in one sentence: each counted by both seats', async () => {
  const review = 'The light is flat, the shop name is misread.';
  const q = review.slice(0, -1);
  assert.equal((await both(review, [one(1, q, 'light')])).lifted, true);
  assert.equal((await both(review, [one(1, q, 'light')],
    [one(1, q, 'light', 'mood')])).lifted, false, 'numbers differ');
  assert.equal((await both(review, [one(1, q, 'light', 'defect')])).lifted,
    false, 'one of them hard');
  assert.equal((await both(review, [one(1, q)])).lifted, false,
    'a sentence with no fault is unlisted');
});

for (const [name, wrap] of [['words first', (a) => `I cannot read it. ${a}`],
  ['words after it', (a) => `${a} Form: {}`],
  ['no verdict', (a) => a.replace('"verdict":"fault",', '')]]) {
  test(`an answer with ${name} is unread, asked once more`, async () => {
    const asked = [];
    const talk = {};
    const good = given('', [one(1, 'The light is flat', 'light')]);
    const got = await liftAsk(talk, { review: 'The light is flat.',
      reviewer: 'creative-director', taken: [], ask: async () => {
        asked.push(1);
        return wrap(good);
      } });
    assert.equal(got.waiting, true);
    assert.equal(asked.length, 2);
  });
}

for (const said of ['She does not look real.', 'The skin looks plastic.',
  'It looks fake.', 'لا يبدو حقيقياً.', 'بشرة بلاستيكية.',
  'شكلها كالدمية.', 'She looks like a doll.', 'A waxy face.']) {
  test(`not looking real is hard whatever the flag says: ${said}`,
    async () => {
      const got = await both(said, [one(1, said.slice(0, -1), 'style')]);
      assert.equal(got.lifted, false);
    });
}

test('a long sentence is read whole', async () => {
  const review = `The frame is tight and ${'very '.repeat(30)}flat.`;
  const q = review.slice(0, -1);
  assert.equal((await both(review, [one(1, q, 'crop')])).lifted, true);
});

for (const [name, entry] of [
  ['no kind', { fault: 'p' }], ['a kind off the list', { fault: 'p',
    kind: 'vibe' }], ['an extra key', { fault: 'p', kind: 'crop',
    hard: 1 }]]) {
  test(`a seat's fault with ${name} is unread, held`, async () => {
    const got = await both('Flat.', [{ n: 1, quote: 'Flat',
      faults: [entry] }]);
    assert.equal(got.lifted, false);
    assert.equal(got.waiting, true);
  });
}

for (const [name, spoil] of [
  ['beside the sentences', (a) => ({ ...a, note: 'the price is wrong' })],
  ['beside a sentence', (a) => ({ ...a,
    sentences: a.sentences.map((r) => ({ ...r, hard: true })) })]]) {
  test(`an extra key ${name} is unread, held`, async () => {
    const good = JSON.parse(given('', [one(1, 'Flat', 'light')]));
    const got = await liftAsk({}, { review: 'Flat.',
      reviewer: 'creative-director', taken: [],
      ask: async () => JSON.stringify(spoil(good)) });
    assert.equal(got.lifted, false);
    assert.equal(got.waiting, true);
  });
}

for (const kind of ['fact', 'safety']) {
  test(`one seat names ${kind}: nothing is lifted`, async () => {
    const mood = [one(1, 'Flat', 'light')];
    const got = await both('Flat.', mood, [one(1, 'Flat', kind)]);
    assert.equal(got.lifted, false);
    assert.equal(got.why, `a finding is ${kind}`);
  });
}

// what the road's own code adds is no word of the seat: a new such key of
// the real approval road turns this red
test('the approval road\'s real answer is read, both seats', async () => {
  const root = new URL('..', import.meta.url).pathname;
  const call = async (a) => ({ model: a.model, costUsd: 0.1,
    text: given('', [one(1, 'Flat', 'light')]) });
  const ask = seatAsk({ root, docOf: () => 'the work', call });
  const got = await liftAsk({}, { review: 'Flat.',
    reviewer: 'creative-director', taken: [],
    ask: async (seat, task) => JSON.stringify(await ask({ kind: 'lift',
      seat, artifact: 'copy-deliverable', task })) });
  assert.equal(got.lifted, true, got.why);
});

const none = (n, quote) => ({ n, quote, faults: 'none' });
for (const [lang, praise, flat] of [
  ['EN', 'The hook works well', 'The light is flat'],
  ['AR', 'الافتتاحية جميلة', 'الإضاءة باهتة']]) {
  test(`${lang}: praise both seats mark none, with a taste fault`,
    async () => {
      const got = await both(`${praise}. ${flat}.`,
        [none(1, praise), one(2, flat, 'light')]);
      assert.equal(got.lifted, true, got.why);
    });
}

for (const [lang, said] of [['EN', 'Lovely, though the price is wrong'],
  ['AR', 'جميل، لكن السعر خطأ']]) {
  test(`${lang}: praise that hides a hard matter is held`, async () => {
    const got = await both(`${said}. The light is flat.`,
      [none(1, said), one(2, 'The light is flat', 'light')]);
    assert.equal(got.lifted, false);
  });
}

test('none from one seat alone, or from both on all, is held', async () => {
  const review = 'The hook works well. The light is flat.';
  const clear = [none(1, 'The hook works well'),
    one(2, 'The light is flat', 'light')];
  const faulted = [one(1, 'The hook works well', 'mood'), clear[1]];
  assert.equal((await both(review, clear, faulted)).lifted, false);
  assert.equal((await both(review, faulted, clear)).lifted, false);
  const all = [clear[0], none(2, 'The light is flat')];
  assert.equal((await both(review, all)).lifted, false);
});
