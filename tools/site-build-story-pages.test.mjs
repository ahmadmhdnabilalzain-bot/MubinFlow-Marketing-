// The story pages' markup: frames, marks, labels and sections.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { framed, rings, shot } from './lib/site-build/story/shot.mjs';
import { partFor } from './lib/site-build/story/parts.mjs';
import { records } from './lib/site-build/story/records.mjs';
import { toldHome } from './lib/site-build/story/styles.mjs';

const pic = (w, h) => ({ src: 's.webp', small: 'h.webp', half: w / 2, w, h,
  box: [0, 0, 1, 1] });
const words = { en: { recordClaim: 'A claim', stepAbout: 'About you' },
  ar: { recordClaim: 'A claim', stepAbout: 'About you' } };
const story = { pictures: { a: { en: pic(390, 780), ar: pic(390, 780) } },
  flow: { answers: 'How?', steps: ['a'], names: ['stepAbout'] },
  records: [{ id: 'claim', views: [{ screen: 'a', line: 'x',
    device: 'phone', marks: { en: [[0.1, 0.1, 0.2, 0.1]] } }] }] };
const nodes = [{ k: 'h2', t: 'How?' }, { k: 'p', t: 'So.' }];
const told = (lang) => ({ lang, words, name: 'P', note: 'Demo' });

test('a phone frame stands only round a picture as tall as a phone', () => {
  assert.equal(framed('sty-hand', pic(390, 780)), 'sty-hand');
  assert.equal(framed('sty-hand', pic(390, 500)), 'sty-card');
  assert.match(shot(pic(390, 500), { cls: 'sty-hand' }), /sty-card/);
});

test('a mark sits on the shown part, and none outside it', () => {
  const half = [0, 0, 1, 0.5];
  assert.match(rings([[0, 0.25, 0.5, 0.1]], half),
    /inset-block-start:50\.00%/);
  assert.equal(rings([[0, 0.7, 0.5, 0.1]], half), '');
});

test('a section is answered by the story’s own part, else not', () => {
  const made = partFor(story, 'How?', nodes, told('en'));
  assert.match(made, /sty-flow/);
  assert.match(made, /class="sty-step">About you</);
  assert.equal(partFor(story, 'Why?', nodes, told('en')), null);
  assert.equal(partFor(undefined, 'How?', nodes, told('en')), null);
});

test('with no gated word, a step is numbered, never shown in English',
  () => {
    const made = partFor(story, 'How?', nodes, told('ar'));
    assert.doesNotMatch(made, /About you/);
    assert.match(made, /sty-num/);
  });

test('records switch by radio; with no gated label all stand', () => {
  const p = (lang) => ({ lang, words });
  const s = { ...story, lines: {} };
  assert.match(records(nodes, s, p('en')), /type="radio"[^>]*id="rec-claim"/);
  const ar = records(nodes, s, p('ar'));
  assert.doesNotMatch(ar, /radio|A claim/);
  assert.match(ar, /sty-all/);
});

test('the home page is told only when a product filed a cover', () => {
  const first = { groups: [{ product: { en: 'P' } }] };
  assert.equal(toldHome({ first, stories: { P: { cover: {} } } }), true);
  assert.equal(toldHome({ first, stories: {} }), false);
  assert.equal(toldHome({ first }), false);
});

// one lost brace once nested every phone rule inside the desktop block
test('every story stylesheet closes each block it opens', () => {
  const dir = new URL('./lib/site-build/story/', import.meta.url);
  for (const name of fs.readdirSync(dir).filter((f) => f.endsWith('.css'))) {
    const css = fs.readFileSync(new URL(name, dir), 'utf8');
    let depth = 0;
    for (const c of css.replace(/\/\*[\s\S]*?\*\//g, '')) {
      depth += Number(c === '{') - Number(c === '}');
      assert.ok(depth >= 0 && depth <= 3, `${name}: braces do not balance`);
    }
    assert.equal(depth, 0, `${name}: a block is left open`);
  }
});
