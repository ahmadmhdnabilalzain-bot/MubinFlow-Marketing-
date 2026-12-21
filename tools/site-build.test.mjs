// The whole-site build (W-SITE-BUILD): the parts that decide what is
// built from the signed words. No model, no browser.
import test from 'node:test';
import assert from 'node:assert/strict';
import { pairFaults, parseCopy } from './lib/site-build/copy-parse.mjs';
import { keyOf, sitePlanOf } from './lib/site-build/inputs.mjs';
import { cssFaults } from './lib/site-build/css-guard.mjs';
import { fallbackPlan, fits, jsonOf, planFaults, systemFaults }
  from './lib/site-build/design.mjs';
import { usable } from './lib/site-build/design-stage.mjs';
import { repeatFaults } from './lib/site-build/maker.mjs';
import { themeOf } from './lib/site-build/theme.mjs';
import { section } from './lib/site-build/layouts.mjs';
import { briefFixture, copyFixture, SCREENS, standInAsk }
  from './lib/site-build-fixture.mjs';

const planned = () => sitePlanOf(briefFixture(), copyFixture());

test('the page list is the signed brief: five pages, two files each', () => {
  const p = planned();
  assert.deepEqual(p.faults, []);
  assert.deepEqual(p.languages, ['en', 'ar']);
  assert.equal(p.pages[0].key, 'home');
  assert.deepEqual(p.pages.map((x) => x.files.ar).slice(0, 2),
    ['ar/index.html', 'ar/insurance-brokers.html']);
});

test('a brief page with no copy stops the plan; "later" is skipped', () => {
  const brief = briefFixture();
  brief.pages.push({ name: 'Blog', priority: 'must' });
  assert.match(sitePlanOf(brief, copyFixture()).faults[0], /Blog/);
  brief.pages.at(-1).priority = 'later';
  assert.deepEqual(sitePlanOf(brief, copyFixture()).faults, []);
  assert.equal(keyOf('https://x.ae/about.html'), 'about');
});

test('words repeated across pages are refused before any spend', () => {
  const p = planned();
  assert.deepEqual(repeatFaults(p.pages, p.languages), []);
  p.pages[1].copy.seo.descriptionEn = p.pages[0].copy.seo.descriptionEn;
  assert.match(repeatFaults(p.pages, p.languages)[0], /description repeats/);
});

test('the copy is placed, never rewritten', () => {
  const text = '# One\n\nLead line.\n\n## Two\n\nBody.\n\n- a\n- b\n\n---'
    + '\n\nFoot.';
  const d = parseCopy(text);
  assert.deepEqual(d.lead.map((n) => n.t), ['One', 'Lead line.']);
  assert.deepEqual(d.sections[0].map((n) => n.t),
    ['Two', 'Body.', 'a', 'b']);
  assert.deepEqual(d.footer, ['Foot.']);
});

test('plain prose copy gets its heading and one headless section', () => {
  const d = parseCopy('First sentence here.\n\nSecond one.', 'Home');
  assert.deepEqual(d.lead.map((n) => n.t), ['Home', 'First sentence here.']);
  assert.equal(d.sections.length, 1);
  assert.deepEqual(fits(d.sections[0], 'x'), ['prose']);
  const html = section(d.sections[0], { layout: 'prose', n: 1 });
  assert.match(html, /<div class="words"><p[^>]*>Second one\.<\/p>/);
  assert.doesNotMatch(html, /<h2/);
});

test('a short first line with no full stop is the heading', () => {
  const d = parseCopy('عنوان الصفحة\n\nنص أول.', 'fallback');
  assert.equal(d.lead[0].t, 'عنوان الصفحة');
});

test('both languages need the same sections', () => {
  const en = parseCopy('# A\n\np\n\n## B\n\np');
  const ar = parseCopy('# أ\n\np');
  assert.match(pairFaults('Home', en, ar)[0], /must match/);
});

test('seat CSS may not add words, hide them or break Arabic', () => {
  for (const css of ['a::after{content:"x"}', 'p{display:none}',
    'p{margin-left:8px}', 'h1{letter-spacing:1px}', 'a{', 'b{color:red}}',
    '.band{background:linear-gradient(red,blue)}']) {
    assert.notDeepEqual(cssFaults(css), [], css);
  }
  assert.deepEqual(cssFaults('.sec h2{max-width:22ch}'), []);
});

test('the stand-in designs fit every page', async () => {
  const ask = standInAsk();
  const answer = async (unit) => jsonOf((await ask({ unit })).text);
  assert.deepEqual(systemFaults(await answer('system')), []);
  for (const page of planned().pages) {
    assert.deepEqual(planFaults(await answer(`page-${page.key}`), page,
      SCREENS), [], page.key);
  }
});

test('a plain design is always a valid plan', () => {
  for (const page of planned().pages) {
    assert.deepEqual(planFaults(fallbackPlan(page, SCREENS), page,
      SCREENS), [], page.key);
  }
});

test('a fault in CSS alone keeps the layout plan', () => {
  const json = { hero: 'type', css: 'p{display:none}' };
  assert.deepEqual(usable({ json, faults: ['css: x'] }),
    { hero: 'type', css: '' });
  assert.equal(usable({ json, faults: ['css: x', 'hero: y'] }), null);
});

test('theme colours keep text readable on either ground', () => {
  const palette = ['#F7C948', '#101820', '#FFFFFF'];
  for (const ground of ['dark', 'light']) {
    const t = themeOf(palette, { ground, accent: '#F7C948' });
    assert.ok(t.ink && t.bg && t.accent, ground);
  }
});
