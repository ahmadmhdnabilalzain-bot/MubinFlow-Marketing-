// 4zb: a piece is a real moment of the audience's day. A symbol, a tour
// of screens and a cover a stranger cannot read go back to the writer.
import './lib/ts-load.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { ideaFaults, tourFaults } from './lib/social-idea.mjs';
import { strangerFaults, strangerReader }
  from './lib/social-stranger.mjs';
import { sceneFaults } from './lib/social-layout.mjs';
import { scenePrompt, sceneSet } from './lib/social-scenes.mjs';
import { guidesFor, guidesOfPiece } from './lib/social-guides.mjs';

const campaign = { idea: 'The call that comes on a Friday',
  scene: { who: 'the owner of a florist', moment: 'closing on a Friday',
    trouble: 'a wedding order nobody wrote down' },
  things: [{ thing: 'a ringing phone', why: 'the bride is calling' }],
  question: 'How would I have known?' };

test('a real moment passes; an idea with none goes back', () => {
  assert.deepEqual(ideaFaults(campaign), []);
  const bare = ideaFaults({ idea: 'One unbroken line' }).join('\n');
  for (const k of ['who', 'moment', 'trouble', 'question', 'things']) {
    assert.match(bare, new RegExp(k));
  }
  assert.equal(ideaFaults(undefined).length, 1);
});

test('planted: the keys, an object with no reason to be there', () => {
  const keys = { ...campaign, things: [{ thing: 'a car key', why: '' }] };
  assert.match(ideaFaults(keys).join(), /car key.*no reason/);
  const said = strangerFaults({ about: 'a car rental', stops: true,
    puzzling: ['the house key in a gold loop'] });
  assert.match(said.join(), /car rental.*house key in a gold loop/);
});

test('planted: a carousel of screenshots goes back', () => {
  const slides = (n, scenes) => Array.from({ length: n }, (_x, i) => ({
    en: { headline: 'x' }, ...(i < scenes ? { picture: 'a scene' }
      : {}) }));
  const of = (n, s) => tourFaults({ kind: 'carousel',
    design: { slides: slides(n, s) } });
  assert.match(of(5, 0).join(), /only 0 of the 5/);
  assert.equal(of(5, 2).length, 1);
  assert.deepEqual(of(5, 3), []);
  assert.deepEqual(tourFaults({ kind: 'post', design: {} }), []);
});

test('the stranger sees the cover only, never the caption', async () => {
  let asked;
  const read = strangerReader(async (c) => { asked = c;
    return { text: '{"about":"x","stops":false,"puzzling":[]}' }; });
  const a = await read({ w: { picture: 'A phone rings at dusk',
    caption: { en: 'SECRET' }, campaign, design: { copy: { en: {
      headline: 'Who picks up?' } } } } });
  assert.match(asked.task, /A phone rings[\s\S]*Who picks up/);
  assert.doesNotMatch(asked.task, /SECRET|florist/);
  assert.match(strangerFaults(a).join(), /scroll past/);
  assert.deepEqual(strangerFaults(null), []);
});

test('scenes are made from the cover, kept, and hold the person',
  async () => {
    const calls = [], names = [];
    const w = { picture: 'She closes the shop', design: { people: {},
      slides: [{ picture: 'She checks the order book' }, {},
        { picture: 'She smiles at the door' }] } };
    const got = await sceneSet({ w, cover: 'COVER',
      who: { business: 'b', order: 'o' },
      keep: (name, _what, make) => { names.push(name); return make(); },
      edit: async (x) => { calls.push(x); return { bytes: x.prompt }; } });
    assert.deepEqual(Object.keys(got), ['0', '2']);
    assert.deepEqual(names, ['scene-2', 'scene-4']);
    assert.equal(calls[0].refs[0].bytes, 'COVER');
    assert.match(calls[0].prompt, /same person[\s\S]*order book/);
    assert.match(scenePrompt('A desk', 1, null), /Keep the world/);
    assert.equal(scenePrompt('A desk', 0, null), 'A desk');
  });

test('a slide shows its own scene, and never one it has not', () => {
  const frame = (source) => ({ picture: { source } });
  const doc = { frames: [frame('photo'), frame('photo'), frame('photo'),
    frame('screen:a')] };
  const why = sceneFaults(doc, { 0: 'f', 2: 'f' }).join('\n');
  assert.match(why, /frames\[2\] has no photograph/);
  assert.match(why, /frames\[3\] has its own photograph/);
  assert.doesNotMatch(why, /frames\[[01]\]/);
});

test('the writer is told the idea and the hook for every form', () => {
  for (const f of ['a post (kind post)', 'a carousel (kind carousel)',
    'a reel with `motion` (kind reel)']) {
    const g = guidesFor([f], { goals: 'visits' });
    assert.match(g, /at least three ideas/);
    assert.match(g, /stop the thumb/);
  }
});

test('a repair is told the same guides as the first writing', () => {
  assert.match(guidesOfPiece({ kind: 'carousel' }, {}),
    /at least three ideas[\s\S]*For the carousel/);
  assert.match(guidesOfPiece({ kind: 'reel', motion: {} }, {}),
    /For the motion piece/);
});
