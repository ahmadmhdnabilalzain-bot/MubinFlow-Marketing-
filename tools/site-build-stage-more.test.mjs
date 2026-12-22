// The home page after its opening: the seat's own sections where it
// planned them, else a composition chosen from the copy's shape.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { stageWhat } from './lib/site-build/stage-scenes.mjs';
import { detail } from './lib/site-build/stage-more.mjs';
import { runsOf, shapeOf } from './lib/site-build/stage-shape.mjs';

const both = (t) => ({ en: t, ar: t });
const group = (name, action, screen) => ({ product: both(name),
  live: both('Live'), action: both(action), screens: [screen], to: '/x' });
const groups = [group('Acme - Desk', 'Book Desk', 'desk'),
  group('Acme - Shop', 'Start Shop', 'shop')];
const screens = { desk: { src: 'd.png', w: 20, h: 10 },
  shop: { src: 's.png', w: 20, h: 10 } };
const sec = (h, ...p) => [{ k: 'h2', t: h },
  ...p.map((t) => ({ k: 'p', t }))];
const diff = sec('Why?', 'One system. Not many parts.');
const which = sec('Which?', 'Acme - Desk holds claims. It warns early. '
  + 'Acme - Shop sells.');
const start = sec('Where?', 'Book Desk to see Acme - Desk. Press Start '
  + 'Shop for Acme - Shop. You approve.');
const sections = [diff, which, start];
const home = { about: { heading: both('About'), text: both('We build.') },
  products: groups.map((g) => ({ product: g.product.en,
    line: both('Line.') })) };
const p = { lang: 'en', first: { groups }, screens, links: ['/a', '/b'],
  about: ['/a', '/b'] };
const page = (plan) => stageWhat(sections, p, [], home, plan);
const words = (html) => html.replace(/<svg[\s\S]*?<\/svg>/g, ' ')
  .replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ');

test('a staged home holds the seat’s own classes and screen', () => {
  const html = page({ sections: sections.map(() => ({ screen: 'desk',
    html: '<div class="x-own">{{h}}{{lead}}{{more}}{{list}}{{screen}}'
      + '{{actions}}</div>' })) });
  assert.equal(html.match(/class="x-own"/g).length, 3);
  assert.equal(html.match(/class="sec own st-stage"/g).length, 3);
  assert.match(html, /class="st-detail"/);
  assert.match(html, /Book Desk<\/a>/);
});

test('a plan that cannot be used gives way to the composition', () => {
  const html = page({ sections: [{ html: '<p>hi</p>' }] });
  assert.doesNotMatch(html, /st-stage/);
  assert.match(html, /st-places/);
});

test('the shape comes from the words, not from the words used', () => {
  assert.deepEqual([diff, which, start].map((s) => shapeOf(s, groups)),
    ['words', 'places', 'paths']);
  assert.equal(shapeOf([...diff, { k: 'li', t: 'x' }], groups), 'other');
});

test('each product’s sentences run together, in the copy’s order', () => {
  assert.deepEqual(runsOf(which, groups, 'en')[0], [
    { i: 0, text: 'Acme - Desk holds claims. It warns early.' },
    { i: 1, text: 'Acme - Shop sells.' }]);
});

test('composed sections keep every word, one paragraph each', () => {
  const html = page();
  for (const s of sections) {
    for (const n of s) assert.ok(words(html).includes(n.t), n.t);
  }
  const part = (cls) => new RegExp(`st-${cls}"[\\s\\S]*?</section>`)
    .exec(html)[0];
  assert.equal(part('places').match(/<p>/g).length, 1);
  assert.equal(part('places').match(/st-detail/g).length, 2);
  assert.equal(part('paths').match(/class="btn/g).length, 2);
  assert.match(html, /<svg class="st-draw"[^>]*aria-hidden="true"/);
  assert.doesNotMatch(/<svg[\s\S]*<\/svg>/.exec(html)[0], /<text/);
});

test('a section’s screen is shown whole, never cropped', () => {
  const html = detail({ ...screens.desk, focus: screens.shop }, 'A');
  assert.match(html, /<img src="d\.png"/);
  const css = fs.readFileSync(new URL('./lib/site-build/stage-flow.css',
    import.meta.url), 'utf8');
  assert.match(css, /\.st-detail img\{[^}]*inline-size:100%/);
  assert.doesNotMatch(css, /st-lens[^{]*\{[^}]*aspect-ratio/);
});

test('motion sits behind the reader’s choice; no columns', () => {
  const css = fs.readFileSync(new URL('./lib/site-build/stage-flow.css',
    import.meta.url), 'utf8');
  const still = css.split('@media(prefers-reduced-motion:no-preference)')[0];
  assert.doesNotMatch(still, /animation:(?!none)/);
  assert.doesNotMatch(css, /(^|[;{])\s*columns\s*:/m);
});

test('the demo label is quiet: no solid box', () => {
  for (const [file, rule] of [['stage.css', /\.st p\.st-note,[^{]*\{[^}]*\}/],
    ['pages/product.css', /p\.pp-demo\{[^}]*\}/]]) {
    const found = rule.exec(fs.readFileSync(new URL(
      `./lib/site-build/${file}`, import.meta.url), 'utf8'))[0];
    assert.doesNotMatch(found, /background/);
    assert.match(found, /color:var\(--muted\)/);
  }
});
