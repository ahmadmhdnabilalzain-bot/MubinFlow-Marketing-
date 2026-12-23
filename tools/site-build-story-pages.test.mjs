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

test('stacked records print a repeated line once', () => {
  const view = { screen: 'a', line: 'x', device: 'phone' };
  const s = { ...story, lines: { x: { ar: 'sentence', en: 'sentence' } },
    records: [{ id: 'claim', views: [view] }, { id: 'c2', views: [view] }] };
  const made = records(nodes, s, { lang: 'ar', words });
  assert.equal(made.match(/<figcaption>/g).length, 1);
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

const CSS = fs.readFileSync(new URL('./lib/site-build/story/'
  + 'story-parts.css', import.meta.url), 'utf8');

test('no fade lies over a screen, in a row or alone', () => {
  assert.doesNotMatch(CSS, /linear-gradient/);
  assert.ok(CSS.includes('.sty-shot picture:has(>source[media]) '
    + 'img{mask-image:none'));
});

test('a row rests on whole phones with a clear part of the next', () => {
  assert.match(CSS, /steps\(calc\(var\(--steps\) - 1\),jump-none\)/);
  assert.match(CSS, /calc\(2\.35\*var\(--one\) \+ 4rem\)/);
  assert.ok(CSS.includes('.sty-run li{inline-size:calc('
    + '(100cqi - 1.25rem)/1.35)'));
});

test('a desk screen on a record is whole on a phone too', () => {
  assert.doesNotMatch(CSS, /--z[wxy]|\.sty-wide \.sty-glass\{aspect-ratio/);
});

test('the walked row closes at its end with no empty space', () => {
  assert.ok(CSS.includes('max(var(--walk),min(0px,100cqi - 100%))'));
  assert.ok(CSS.includes('min(calc(-1*var(--walk)),max(0px,100% - 100cqi))'));
});

test('a phone screen in a set or a collage is never drawn small', () => {
  const read = (f) => fs.readFileSync(new URL(`./lib/site-build/story/${f}`,
    import.meta.url), 'utf8');
  assert.match(read('story.css'), /inline-size:max\(34%,13\.5rem\)/);
  assert.match(read('story.css'), /inline-size:max\(29%,13\.5rem\)/);
  assert.match(read('story.css'), /:has\(\.sty-phone\)\{min-block-size:28rem/);
  assert.match(read('story-product.css'),
    /\.sty-collage\{grid-template-columns:minmax\(0,18rem\)/);
});
