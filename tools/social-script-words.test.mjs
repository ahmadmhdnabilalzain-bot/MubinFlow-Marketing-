// LEDGER 4xa: the script the owner approves holds every word and scene a
// video will carry, so a change of any of them asks again.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import './lib/ts-load.mjs';
const { sameScript, scriptOf, scriptFaults } = await import(
  './lib/social-order-script.mjs');

const beats = (line, scene = 'She looks up') => ({ kind: 'reel', film: {
  seconds: 40, script: [{ scene, line, seconds: 5 }, 'A quiet desk'] } });

test('a film written as beats shows every scene and line', () => {
  const { en } = scriptOf(beats('One team for it.'));
  assert.match(en, /^Length: 40 seconds$/m);
  assert.match(en, /She looks up/);
  assert.match(en, /^Voice: One team for it\.$/m);
  assert.match(en, /A quiet desk/);
});
test('planted: a changed beat line or scene is a new script', () => {
  const was = beats('One team for it.');
  assert.equal(sameScript(was, beats('Two teams.')), false);
  assert.equal(sameScript(was, beats('One team for it.', 'A man')), false);
  assert.equal(sameScript(was, beats('One team for it.')), true);
});

const motion = (props, more = {}) => ({ kind: 'reel', motion: {
  family: 'type-in-motion', component: 'x', props, ...more } });

test('planted: any word a motion draws is in the script', () => {
  const was = motion({ text: { text: 'One team.', lang: 'en' },
    items: ['Plan', 'Make'], to: 3 });
  for (const w of ['One team.', 'Plan', 'Make', '3']) {
    assert.match(scriptOf(was).en, new RegExp(`On-screen text: ${w}`));
  }
  const changed = [motion({ ...was.motion.props, items: ['Plan', 'Sell'] }),
    motion({ ...was.motion.props, to: 9 }),
    motion(was.motion.props, { then: [{ props: { label: 'New' } }] })];
  for (const w of changed) assert.equal(sameScript(was, w), false);
});
test('a look that draws no word keeps the script', () => {
  const at = (size) => motion({ text: { text: 'One.', lang: 'en' }, size,
    build: 'word' });
  assert.equal(sameScript(at(150), at(120)), true);
});
test('the script holds against itself when the owner sends it back', () => {
  for (const w of [beats('One.'), motion({ items: ['a', 'b'] })]) {
    assert.deepEqual(scriptFaults(scriptOf(w).en, w), []);
  }
});
