// The mix that is sold is the mix that is written (LEDGER 5dj, 4wn): a
// piece's form is read from what it holds, never from its label.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formFaults, formHeld, keepsForm, writtenToSlots }
  from './lib/social-month-forms.mjs';

const post = { kind: 'post' };
const carousel = { kind: 'carousel', design: { slides: [{}] } };
const motion = { kind: 'reel', motion: {} };
const cine = { kind: 'reel', film: {} };
const four = ['static', 'carousel', 'motion', 'cinematic'];

test('the form is what the piece holds, whatever it says', () => {
  assert.deepEqual([post, carousel, motion, cine].map(formHeld), four);
  const bare = [{ kind: 'carousel', form: 'carousel' },
    { kind: 'reel', form: 'motion' }, { ...motion, film: {} },
    { ...post, design: { slides: [{}] } }];
  assert.deepEqual(bare.map(formHeld), [null, null, null, null]);
});

test('each slot is matched one by one, in number and form', () => {
  assert.deepEqual(formFaults([post, carousel, motion, cine], four), []);
  assert.match(formFaults([post, post, motion, cine], four)[0],
    /piece 2 is asked as a carousel .* holds a static/);
  assert.match(formFaults([post], four)[0], /4 pieces asked, 1 handed in/);
});

test('a wrong month goes back with the facts, then is right', async () => {
  const told = [];
  const write = async (facts) => { told.push(facts);
    return facts.length ? [post, carousel] : [post, post]; };
  const got = await writtenToSlots(write, ['static', 'carousel']);
  assert.deepEqual(got, [post, carousel]);
  assert.equal(told.length, 2);
  assert.match(told[1].join(' '), /piece 2 is asked as a carousel/);
});

test('still wrong after its rounds: the order is held', async () => {
  let asked = 0;
  await assert.rejects(writtenToSlots(async () => { asked++;
    return [post, post]; }, ['static', 'motion']),
  /held for our team.*piece 2 is asked as a motion/);
  assert.equal(asked, 3);
});

test('a redone or swapped piece keeps its form', async () => {
  const back = [post, post, carousel];
  const agents = keepsForm({ repair: async () => back.shift(),
    revise: async () => post });
  assert.equal(await agents.repair({}, carousel, []), carousel);
  await assert.rejects(agents.revise({}, motion, 'x'),
    /held for our team.*was a motion/);
  // a piece that never held a form is not held to one
  assert.equal(await agents.revise({}, { kind: 'carousel' }, 'x'), post);
});
