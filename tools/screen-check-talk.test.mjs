// The second viewer's reason is a talk: the strategist opens it with its
// own reason, the director answers with a new choice, and only the
// strategist confirms. After three the manager rules, and the order goes
// on or stops by that ruling.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import 'tsx';
import { had, ruled, liftingText, jobTalks } from './lib/had-testkit.mjs';
import { chooseViews, choiceProblems } from './lib/screen-choice.mjs';

const product = { name: 'Projects', does: 'runs building work',
  screens: [{ id: 'home', bytes: Buffer.from('home') }] };
const DIRECTOR = 'creative-director';
const CHECKER = 'marketing-strategist';

/** The checker passes from round `from`; the manager says `stands`. */
function seats(from, stands = true) {
  const seen = [];
  let round = 0;
  const ask = async (q) => {
    seen.push(q);
    if (q.seat === 'choose') {
      round += 1;
      return { text: JSON.stringify({ views: ['home'],
        why: `I chose home, try ${round}.` }) };
    }
    if (q.seat === 'read') return { text: '{"says":"runs something"}' };
    if (q.seat === 'check') {
      return { text: JSON.stringify({ why: `Reason ${round}.`,
        verdict: round >= from ? 'right' : 'vague' }) };
    }
    if (liftingText(q)) return liftingText(q);
    if (q.task.includes('--- the ruling ---')) {
      return { text: had('I have the ruling.') };
    }
    if (q.task.includes('"stands"')) {
      return { text: ruled('Show the site list.', stands) };
    }
    return { text: '{"settled":true,"words":"I take these views."}' };
  };
  return { seen, ask };
}
const check = (got) => got.talks.find((t) => t.id
  === 'screen-check/Projects');
const lines = (t) => t.turns.map((x) => [x.kind, x.by, x.text]);

test('the checker opens, the director answers, the checker confirms',
  async () => {
    const got = await chooseViews(product, { ask: seats(2).ask });
    assert.deepEqual(lines(check(got)), [
      ['ask', CHECKER, 'Reason 1.'],
      ['answer', DIRECTOR, 'I chose home, try 2.'],
      ['confirm', CHECKER, 'Reason 2.']]);
    assert.deepEqual(got.views, ['home']);
  });

test('a right first reading opens no checker talk', async () => {
  const s = seats(1);
  const got = await chooseViews(product, { ask: s.ask });
  assert.equal(check(got), undefined);
  assert.equal(s.seen.filter((q) => q.seat === 'choose').length, 1);
});

test('after three the manager rules to go on', async () => {
  const s = seats(99);
  const got = await chooseViews(product, { ask: s.ask });
  const t = check(got);
  assert.equal(t.turns.filter((x) => x.kind === 'again').length, 3);
  assert.equal(t.turns.filter((x) => x.kind === 'confirm').length, 2);
  assert.equal(t.state, 'confirmed');
  assert.deepEqual(t.turns.slice(-2).map((x) => x.text),
    ['I have the ruling.', 'I have the ruling.']);
  assert.equal(s.seen.filter((q) => q.seat === 'choose').length, 4);
  assert.deepEqual(got.views, ['home']);
  assert.deepEqual(choiceProblems([got], ['Projects']), []);
});

test('a ruling that the views do not stand is acted on, then judged',
  async () => {
    const s = seats(5, false);
    const got = await chooseViews(product, { ask: s.ask });
    const chose = s.seen.filter((q) => q.seat === 'choose');
    assert.equal(chose.length, 5, 'one more choice, after the ruling');
    assert.match(chose.at(-1).task, /Show the site list/);
    assert.equal(check(got).stands, false);
    assert.ok(check(got).acted);
    assert.deepEqual(got.views, ['home'], 'the checker passed the fifth');
    assert.deepEqual(choiceProblems([got], ['Projects']), []);
  });

test('still wrong after the ruled choice: no views go on', async () => {
  const got = await chooseViews(product, {
    held: { talks: jobTalks() }, ask: seats(99, false).ask });
  assert.equal(check(got).state, 'confirmed');
  assert.deepEqual(got.views, []);
  assert.match(choiceProblems([got], ['Projects']).join(), /stranger/);
});

test('a run that dies after the second choice does not pay it again',
  async () => {
    const s = seats(2);
    const held = {};
    let died = false;
    held.save = () => {
      if (!died && held.rounds.length === 2) {
        died = true;
        throw new Error('disk gone');
      }
    };
    await assert.rejects(chooseViews(product, { held, ask: s.ask }),
      /disk gone/);
    const disk = JSON.parse(JSON.stringify(held));
    const got = await chooseViews(product, { held: disk, ask: s.ask });
    assert.equal(check(got).state, 'confirmed');
    assert.equal(s.seen.filter((q) => q.seat === 'choose').length, 2);
  });
