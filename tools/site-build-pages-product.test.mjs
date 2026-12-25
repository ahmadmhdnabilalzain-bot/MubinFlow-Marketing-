// The product page of a website order: what it must hold, and that a
// missing word is refused by name, never invented.
import test from 'node:test';
import assert from 'node:assert/strict';
import { copyWordHits } from './lib/site-copy-gates.mjs';
import fs from 'node:fs';
import { sitePlanOf } from './lib/site-build/inputs.mjs';
import { stageOf } from './lib/site-build/stage-words.mjs';
import { productFaults, productOf } from
  './lib/site-build/pages/product-facts.mjs';
import { productBody } from './lib/site-build/pages/product.mjs';
import { pairScreens } from './lib/site-build/pages/pair.mjs';
import { homeMotion } from './lib/site-build/pages/index.mjs';
import { briefFixture, pagesCopyFixture } from
  './fixtures/site-pages-copy.mjs';

const SCREENS = ['broker-home', 'client-claims', 'company-fleet',
  'company-medical'];
const concept = { screenIds: SCREENS, motion: SCREENS.join(', ') };
const MARKET = ['marketing-concepts'];

function setup(copy = pagesCopyFixture()) {
  const { pages } = sitePlanOf(briefFixture(), copy);
  const first = stageOf(copy, { pages, concept: { ...concept,
    screenIds: [...SCREENS, ...MARKET] },
  assets: [{ id: MARKET[0], product: 'MubinFlow - Marketing' }] });
  const screens = Object.fromEntries(SCREENS.map((id) => [id,
    { src: `assets/${id}.png`, w: 1600, h: 1000 }]));
  const page = pages.find((p) => p.key === 'insurance-brokers');
  return { page, ctx: { pages, first, screens } };
}

const linkOf = (d) => (d.startsWith('/contact')
  ? '/en/contact?product=insurance-brokers#contact' : null);
const bodyOf = (lang = 'en') => {
  const { page, ctx } = setup();
  return productBody(page, lang, ctx, linkOf);
};
const textOf = (html) => html.replace(/<[^>]*>/g, ' ');
const count = (s, part) => s.split(part).length - 1;

test('a product page is the one a first-screen product names', () => {
  const { page, ctx } = setup();
  assert.equal(productOf(page, ctx).name, 'MubinFlow - Insurance Brokers');
  assert.equal(productOf(ctx.pages[0], ctx), null);
  assert.equal(productOf(ctx.pages.find((p) => p.key === 'about'), ctx),
    null);
});

test('it names the product in full, marks nothing and labels demos', () => {
  const html = bodyOf();
  assert.ok(html.includes('MubinFlow - Insurance Brokers'));
  assert.doesNotMatch(textOf(html), /MubinFlow(?! - )/);
  assert.ok(!html.includes('>Live<') && !html.includes('></i>Live'));
  assert.ok(html.includes('Example: demo with fictional data'));
});

test('Book a demo goes to Contact with the product chosen', () => {
  assert.ok(count(bodyOf(),
    'href="/en/contact?product=insurance-brokers#contact"') >= 2);
});

test('every screen and every section of the copy is shown', () => {
  const html = bodyOf();
  for (const id of SCREENS) assert.ok(html.includes(`assets/${id}.png`), id);
  const { page } = setup();
  for (const s of page.doc.en.sections) {
    assert.equal(count(html, `>${s[0].t}<`), 1, s[0].t);
  }
});

test('the Arabic page holds the Arabic words', () => {
  const html = bodyOf('ar');
  assert.ok(!html.includes('متاح'));
  assert.ok(!html.includes('The book of business'));
});

test('a missing word or screen is refused by name', () => {
  const run = (change) => {
    const { page, ctx } = setup();
    change(page, ctx);
    return productFaults(page, ctx, ['en', 'ar']).join(' | ');
  };
  assert.equal(run(() => {}), '');
  assert.match(run((p, c) => delete c.first.groups[0].note.en),
    /no en "demoLabel"/);
  assert.match(run((p) => { p.copy.callsToAction = []; }),
    /no call to action/);
  assert.match(run((p) => { p.doc.en.sections = []; }), /no "## " section/);
  assert.match(run((p, c) => { c.screens = {}; }), /no screens/);
});

test('a section stands beside the screen it speaks of', () => {
  const ids = ['broker-home', 'company-fleet', 'company-medical',
    'client-claims'];
  const s = (h, p) => [{ k: 'h2', t: h }, { k: 'p', t: p }];
  const sections = [s('The book of business', 'The broker home shows it.'),
    s('Claims, followed', 'A person starts a claim.'),
    s('A company fleet', 'Vehicles and cover.'),
    s('Group medical cover', 'Members and employees.')];
  assert.deepEqual(pairScreens(sections, ids), [['broker-home'],
    ['client-claims'], ['company-fleet'], ['company-medical']]);
});

test('screens no section names keep their order, none is left out', () => {
  const s = (h) => [{ k: 'h2', t: h }];
  assert.deepEqual(pairScreens([s('One'), s('Two')], ['a-x', 'b-y', 'c-z']),
    [['a-x'], ['b-y', 'c-z']]);
  assert.deepEqual(pairScreens([s('One'), s('Two'), s('Three')], ['a-x']),
    [['a-x'], ['a-x'], ['a-x']]);
});

test('exact facts refuse the page by name; words are noted', () => {
  for (const [bad, why] of [['It costs AED 500.', /a price/],
    ['It includes two rounds of changes.', /an order rule/],
    ['We reply within one day.', /a time promise/],
    ['We guarantee more policies.', /a promise of a result/]]) {
    const { page, ctx } = setup();
    page.copy.text.en.body += `\n\n${bad}`;
    assert.match(productFaults(page, ctx, ['en', 'ar']).join(' | '), why,
      bad);
  }
  for (const [word, why] of [['Reports are coming soon.', /later product/],
    ['It is ISO 27001 certified.', /compliance claim/],
    ['قريبًا', /later product/]]) {
    const { page, ctx } = setup();
    page.copy.text.en.body += `\n\n${word}`;
    assert.deepEqual(productFaults(page, ctx, ['en', 'ar']), [], word);
    assert.match(copyWordHits(word).map((h) => h.why).join(), why, word);
  }
});

test('the stand-in copy refuses no product page', () => {
  const { ctx } = setup();
  for (const key of ['insurance-brokers', 'marketing']) {
    const page = ctx.pages.find((p) => p.key === key);
    assert.deepEqual(productFaults(page, { ...ctx,
      screens: { ...ctx.screens, 'marketing-concepts': {} } },
    ['en', 'ar']), [], key);
  }
});

test('a phone gets the readable crop of the screen a scene speaks of', () => {
  const { page, ctx } = setup();
  // as focusScreens returns a screen: both pictures in WebP too
  Object.assign(ctx.screens['client-claims'], {
    webp: [{ src: 'assets/c-full.webp', w: 1600 }],
    focus: { src: 'assets/c-focus.png', w: 9, h: 7,
      webp: { src: 'assets/c-focus.webp', w: 9 } } });
  const html = productBody(page, 'en', ctx, linkOf);
  assert.match(html, /<source media="\(max-width:40rem\)" [^>]*c-focus\.webp/);
  assert.equal(count(html, '<source '), 2, 'the scene only');
});

test('a scene screen comes from its place in the opening', () => {
  const html = bodyOf();
  assert.match(html, /class="pp-panel pp-shot st-card pp-from-wall"/);
  assert.match(html, /class="pp-panel pp-shot st-card pp-from-a"/);
});

test('scenes use the home page motion, with no second one', () => {
  const css = fs.readFileSync(new URL(
    './lib/site-build/pages/product.css', import.meta.url), 'utf8');
  assert.doesNotMatch(css, /@keyframes/);
  assert.match(css, /animation:forward /);
});

test('the home motion is read from the home stylesheet', () => {
  assert.match(homeMotion(), /^@keyframes forward[^{]*\{/);
  assert.match(homeMotion(), /transform:\s*none\}\s*\}$/);
});

test('a scene is not a scroll box, or its motion never runs', () => {
  const css = fs.readFileSync(new URL(
    './lib/site-build/pages/product.css', import.meta.url), 'utf8');
  assert.match(css, /\.pp-scene\{[^}]*overflow:clip/);
});

test('a window whose scenes use every capture still opens on one', () => {
  const { page, ctx } = setup();
  const marketing = sitePlanOf(briefFixture(), pagesCopyFixture()).pages
    .find((p) => p.key === 'marketing');
  const id = MARKET[0];
  const full = { ...ctx, captures: [{ id,
    product: 'MubinFlow - Marketing' }], first: stageOf(pagesCopyFixture(), {
    pages: ctx.pages, concept: { ...concept, screenIds: [...SCREENS, id] },
    assets: [{ id, product: 'MubinFlow - Marketing' }] }),
  screens: { ...ctx.screens, [id]: { src: 'assets/m.png', w: 1600,
    h: 1000 } } };
  assert.ok(page && marketing.doc.en.sections.length >= 1);
  const body = productBody(marketing, 'en', full, linkOf);
  assert.match(body.slice(0, body.indexOf('pp-scene')), /assets\/m\.png/);
});
