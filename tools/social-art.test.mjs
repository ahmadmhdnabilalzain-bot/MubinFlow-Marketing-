// The motion art form: what it refuses before a frame is rendered, what
// it takes as a direction, and that it finishes with nobody stepping in.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import './lib/ts-load.mjs';
import { directionFor } from './lib/social-art-direction.mjs';
import { artScript, artShape } from './lib/social-art-story.mjs';
import { storyFaults } from './lib/social-story.mjs';
import { story } from '../lab/w-motion-art/story.mjs';

const art = (f) => import(`../packages/studio/src/families/art/${f}.ts`);
const g = await art('gates');
const { words, shape, roundRect } = await art('items');
const { pose } = await art('geom');
const { parseDirection } = await art('direction');
const { fallbackDirection } = await art('fallback');
const { filmFaults } = await art('plan');
const { cuesOf, dropFrame } = await art('cues');

const brand = { name: 'MubinFlow - Insurance Brokers',
  product: 'Insurance Brokers' };
const script = artScript(story, brand);
const facts = 'MubinFlow - Insurance Brokers. Book a demo.';

const word = (id, size, y, x = 540, role = 'type') => words(id, role,
  'Claims', { face: 'grotesk', size, fill: '#fff' }, pose(x, y));
const block = (id, y, h) => shape(id, 'character', roundRect(900, h, 20),
  { fill: '#fff' }, pose(540, y));
const moving = (more) => (f) => [word('a', 200, 600 + (f % 9) * 8),
  block('b', 1300 + (f % 7) * 9, 700), ...more];

test('a sound film passes every gate', () => {
  assert.deepEqual(g.gateFaults(moving([word('c', 80, 900)]), 150), []);
});

test('planted: a screen standing still over 1.2 s is refused', () => {
  const still = () => [word('a', 200, 600), block('b', 1300, 700)];
  assert.match(g.stillFaults(still, 120).join(), /still/);
});

test('planted: a dead zone over a third of the frame is refused', () => {
  const top = (f) => [word('a', 200, 300 + (f % 9) * 8)];
  assert.ok(g.deadFaults(top, 90).length);
});

test('planted: text under the phone size is refused', () => {
  assert.match(g.typeFaults(() => [word('a', 30, 600)], 30).join(),
    /44 at least/);
});

test('planted: words outside the safe area are refused', () => {
  assert.match(g.safeFaults(() => [word('a', 90, 1700)], 30).join(),
    /safe area/);
});

test('planted: everything one size is refused', () => {
  const flat = () => [word('a', 90, 500), word('b', 90, 900)];
  assert.match(g.sizeFaults(flat, 60).join(), /one size/);
});

test('planted: a list as the main act is refused', () => {
  const list = () => [0, 1, 2, 3].map((i) => word(`r${i}`, 60,
    600 + i * 100));
  assert.match(g.listFaults(list, 30).join(), /list/);
});

test('planted: a beat with nothing changing is refused', () => {
  const held = (f) => [word('a', 200, f < 30 ? 600 + f * 4 : 720),
    block('b', 1300, 700)];
  assert.ok(g.beatFaults(held, 120).length);
});

test('the story of piece p2 is the arc this form draws', () => {
  assert.equal(artShape(story), true);
  assert.deepEqual(storyFaults({ story }, { facts }), []);
  assert.equal(script.meet.more, 'and many more');
  assert.equal(script.meet.systems.length, 4);
});

test('planted: rows may be left out only by the art arc', () => {
  const beats = story.beats.map((b) => (b.show.kind === 'chat'
    ? { ...b, show: { kind: 'clock', time: '17:40' } } : b));
  assert.match(storyFaults({ story: { beats } }, { facts }).join(),
    /rows/);
});

test('the fallback direction makes a film that passes its gates', () => {
  const d = fallbackDirection(script);
  assert.equal(parseDirection(d, script).ok, true);
  assert.deepEqual(filmFaults({ d, s: script }), []);
  assert.equal(dropFrame(d), cuesOf(d).find((c) => c.sfx === 'hit').f);
});

for (const [name, change, want] of [
  ['a colour lost on the ground', (d) => { d.cast[0].colour = '#111111'; },
    /lost on the ground/],
  ['strangers that look alike', (d) => d.cast.forEach((m) => {
    m.shape = 'disc'; }), /strangers differ/],
  ['an act too short to read', (d) => { d.rhythm.cross = 5; }, /beats/],
  ['a member missing', (d) => d.cast.pop(), /members for 4 systems/],
  ['a key it does not know', (d) => { d.script = 'other words'; },
    /direction|unrecognized/i]]) {
  test(`planted: a direction with ${name} is refused`, () => {
    const d = structuredClone(fallbackDirection(script));
    change(d);
    const got = parseDirection(d, script);
    assert.equal(got.ok, false);
    assert.match(got.faults.join(), want);
  });
}

test('a seat that errs is told why and asked again', async () => {
  const good = JSON.stringify(fallbackDirection(script));
  const asked = [];
  const ask = async ({ task }) => { asked.push(task);
    return { text: asked.length === 1 ? 'no' : good }; };
  const got = await directionFor({ script, brand, ask });
  assert.equal(got.by, 'seat');
  assert.match(asked[1], /was refused/);
});

test('a seat that never passes: code directs, the words stay', async () => {
  const before = structuredClone(script);
  const got = await directionFor({ script, brand,
    ask: async () => ({ text: '{}' }) });
  assert.equal(got.by, 'code');
  assert.equal(got.tries.length, 3);
  assert.deepEqual(script, before);
});

test('a seat that cannot be reached: code directs', async () => {
  const got = await directionFor({ script, brand,
    ask: async () => { throw new Error('refused'); } });
  assert.equal(got.by, 'code');
});

test('a long name with no wordmark file stays in the safe area', () => {
  const long = { ...script, close: { ...script.close,
    brand: 'Qaswa Cooling and Ventilation' } };
  assert.deepEqual(filmFaults({ d: fallbackDirection(long), s: long }), []);
});

test('another client keeps its own light brand with no seat at all', () => {
  const colours = { ground: '#f3efe6', ink: '#17202a', accent: '#c2410c' };
  const d = fallbackDirection(script, colours);
  assert.equal(d.ground, colours.ground);
  assert.equal(d.accent, colours.accent);
  assert.equal(parseDirection(d, script).ok, true);
});
