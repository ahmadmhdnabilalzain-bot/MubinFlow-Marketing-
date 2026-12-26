import { test } from 'node:test';
import assert from 'node:assert/strict';
import { auditMotion, parseCss } from './motion-audit.mjs';

const css = (text) => [{ name: 'a.css', text }];
const js = (text) => [{ name: 'a.js', text }];
const rules = (files) => auditMotion(files).map((f) => f.rule);
const count = (files, r) => rules(files).filter((x) => x === r).length;
const G = '@media (prefers-reduced-motion: no-preference) {}';

test('layout property in keyframes and in a transition', () => {
  const kf = `${G}@keyframes k{from{width:0}to{width:9px}}`;
  assert.ok(rules(css(kf)).includes('layout-property'));
  const tr = `${G}.a{transition:transform 1s, top 1s}`;
  assert.equal(count(css(tr), 'layout-property'), 1);
});

test('edge: translate keyframes and transform transitions are clean', () => {
  const kf = `${G}@keyframes k{from{translate:0 4px}to{translate:0 0}}`;
  assert.deepEqual(rules(css(kf)), []);
  assert.deepEqual(rules(css(`${G}.a{transition:transform 1s}`)), []);
});

test('transition all and ease-in are flagged', () => {
  const r = rules(css(`${G}.a{transition: all 200ms ease-in}`));
  assert.ok(r.includes('transition-all') && r.includes('ease-in-ui'));
});

test('edge: ease-in-out is not ease-in', () => {
  const t = `${G}.a{transition: opacity 200ms ease-in-out}`;
  assert.deepEqual(rules(css(t)), []);
});

test('animation with no reduced-motion rule is flagged once', () => {
  const t = '@keyframes k{from{opacity:0}to{opacity:1}} .a{animation:k 1s}';
  assert.equal(count(css(t), 'no-reduced-motion'), 1);
});

test('edge: a reduced-motion rule in a comment does not count', () => {
  const t = '/* @media (prefers-reduced-motion: reduce) {} */'
    + '@keyframes k{from{opacity:0}to{opacity:1}}';
  assert.equal(count(css(t), 'no-reduced-motion'), 1);
  assert.equal(count(css(`${t}${G}`), 'no-reduced-motion'), 0);
});

test('letter-spacing on Arabic selectors is flagged', () => {
  const t = ':lang(ar) h1{letter-spacing:.1em}';
  assert.ok(rules(css(t)).includes('arabic-letter-spacing'));
});

test('edge: zero letter-spacing on rtl is fine', () => {
  assert.deepEqual(rules(css('[dir="rtl"] h1{letter-spacing:0}')), []);
});

test('chars split with no rtl branch is flagged', () => {
  const bad = "SplitText.create(e,{type:'chars'}); // prefers-reduced-motion";
  assert.ok(rules(js(bad)).includes('arabic-chars-split'));
});

test('edge: chars split behind an rtl check is clean', () => {
  const ok = "const r = el.closest('[dir=\"rtl\"]');"
    + "\nSplitText.create(e,{type:'chars'}); // prefers-reduced-motion";
  assert.ok(!rules(js(ok)).includes('arabic-chars-split'));
});

test('motion code with no reduced-motion check is flagged', () => {
  assert.ok(rules(js('gsap.to(a,{x:1})')).includes('no-reduced-motion'));
});

test('edge: matchMedia no-preference branch passes', () => {
  const t = "gsap.matchMedia().add('(prefers-reduced-motion: "
    + "no-preference)', f)";
  assert.deepEqual(rules(js(t)), []);
});

test('hidden-by-default reveal flagged outside the guard', () => {
  assert.ok(rules(css('.reveal{opacity:0}')).includes('hidden-by-default'));
  const safe = '@media (prefers-reduced-motion: no-preference)'
    + '{.reveal{opacity:0}}';
  assert.ok(!rules(css(safe)).includes('hidden-by-default'));
});

test('edge: hidden inside the reduce query is still flagged', () => {
  const t = '@media (prefers-reduced-motion: reduce){.reveal{opacity:0}}';
  assert.ok(rules(css(t)).includes('hidden-by-default'));
});

test('long durations flagged; scroll timelines are exempt', () => {
  const long = `${G}.a{animation-duration: 1.4s}`;
  assert.ok(rules(css(long)).includes('long-duration'));
  const tl = `${G}.a{animation: rise 3s linear both;`
    + 'animation-timeline: view()}';
  assert.ok(!rules(css(tl)).includes('long-duration'));
});

test('edge: the parser reports the line of each declaration', () => {
  const d = parseCss('.a{\n  color:red;\n  top:0}');
  assert.deepEqual(d.map((x) => [x.prop, x.line]),
    [['color', 2], ['top', 3]]);
});
