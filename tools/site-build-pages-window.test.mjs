// The second product's page opens straight into its app, from its filed
// captures, in the page's language.
import test from 'node:test';
import assert from 'node:assert/strict';
import { sitePlanOf } from './lib/site-build/inputs.mjs';
import { stageOf } from './lib/site-build/stage-words.mjs';
import { productOf } from './lib/site-build/pages/product-facts.mjs';
import { productBody } from './lib/site-build/pages/product.mjs';
import { briefFixture, pagesCopyFixture } from
  './fixtures/site-pages-copy.mjs';

const IDS = ['content-calendar', 'concepts', 'dashboard', 'dashboard-ar',
  'order-timeline', 'approvals', 'results'].map((n) => `marketing-${n}`);
const captures = IDS.map((id) => ({ id, product: 'MubinFlow - Marketing' }));

function setup() {
  const copy = pagesCopyFixture();
  const { pages } = sitePlanOf(briefFixture(), copy);
  const first = stageOf(copy, { pages, assets: captures,
    concept: { screenIds: IDS.slice(0, 2) } });
  const screens = Object.fromEntries(IDS.map((id) => [id,
    { src: `assets/${id}.png`, w: 1600, h: 1000,
      focus: { src: `assets/${id}-focus.png`, w: 9, h: 7 } }]));
  const page = pages.find((p) => p.key === 'marketing');
  return { page, ctx: { pages, first, screens, captures } };
}
const bodyOf = (lang) => {
  const { page, ctx } = setup();
  return productBody(page, lang, ctx, () => '/x');
};
const heroOf = (html) => html.slice(0, html.indexOf('</section>'));

test('it takes all its filed captures, Arabic ones apart', () => {
  const { page, ctx } = setup();
  const p = productOf(page, ctx);
  assert.equal(p.window, true);
  assert.equal(p.screens.length, 6);
  assert.ok(!p.screens.includes('marketing-dashboard-ar'));
});

test('it opens into the app, not on the first product\'s desk', () => {
  const hero = heroOf(bodyOf('en'));
  assert.match(hero, /pp-hero pp-window/);
  assert.doesNotMatch(hero, /pp-desk|pp-wall/);
  // two screens in the window that no section below shows again
  const body = bodyOf('en');
  const below = body.slice(hero.length);
  const shown = [...hero.matchAll(/assets\/(marketing-[\w-]+)\.png/g)]
    .map((m) => m[1]);
  assert.equal(shown.length, 2);
  for (const id of shown) assert.ok(!below.includes(`${id}.png`), id);
});

test('under the opening no screen is shown twice', () => {
  const body = bodyOf('en');
  const srcs = [...body.slice(heroOf(body).length)
    .matchAll(/<img src="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(srcs.length, 2);
  assert.equal(new Set(srcs).size, srcs.length);
});

test('the Arabic page shows the Arabic capture where there is one', () => {
  const { page, ctx } = setup();
  ctx.screens['marketing-dashboard-ar'] = { src: 'assets/c-ar.png', w: 16,
    h: 10 };
  assert.match(heroOf(productBody(page, 'ar', ctx, () => '/x')),
    /assets\/c-ar\.png/);
});
