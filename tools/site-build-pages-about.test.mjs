// About opens on the two products standing together, each with a real
// screen of its own; the Marketing window carries no unreadable extras.
import fs from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { aboutBody } from './lib/site-build/pages/about.mjs';
import { storyFamily } from './lib/site-build/story/about.mjs';
import { scenePair } from './lib/site-build/pages/product-facts.mjs';
import { appWindow } from './lib/site-build/pages/opening.mjs';

const shot = (id) => ({ src: `img/${id}.avif`, w: 1600, h: 1000 });
const group = (name, screens) => ({ product: { en: name, ar: name },
  screens, live: { en: 'Live' }, note: { en: 'Demo' } });
const ctx = { first: { groups: [group('MubinFlow - Insurance Brokers',
  ['broker-home']), group('MubinFlow - Marketing', [])] },
screens: { 'broker-home': shot('broker-home'), 'mk-home': shot('mk-home') },
captures: [{ product: 'MubinFlow - Marketing', id: 'mk-home' }] };
const nodes = (t) => [{ k: 'h', level: 1, t }, { k: 'p', t: 'words' }];
const page = { copy: { callsToAction: [] }, doc: { en: { lead: nodes('About'),
  sections: [nodes('Is'), nodes('Aim')] } } };

test('one screen of each product opens About', () => {
  const html = aboutBody(page, 'en', ctx, () => '');
  const open = html.slice(0, html.indexOf('</section>'));
  assert.equal(open.match(/<figure/g)?.length, 2);
  assert.match(open, /broker-home[\s\S]*mk-home/);
});

test('the app window shows its screen in front of the next one', () => {
  const html = appWindow({ p: { name: 'MubinFlow - Marketing',
    live: { en: 'Live' }, note: { en: 'Demo' } }, lead: nodes('M'),
  lang: 'en', ctx, acts: '', ids: ['mk-home', 'broker-home'] });
  assert.equal(html.match(/<figure/g)?.length, 2);
  assert.match(html, /pp-back[\s\S]*broker-home[\s\S]*pp-main[\s\S]*mk-home/);
});

test('a button label is one run of text around a Latin name', () => {
  // as a flex box the <bdi> name became a column of its own, and without
  // a gap it touched the verb
  const css = fs.readFileSync(new URL('./lib/site-build/base.css',
    import.meta.url), 'utf8');
  assert.match(css, /\.btn\{display:inline-block;align-content:center;/);
});

test('each language pairs the screens by its own captures\' shapes', () => {
  const s = (id, h) => [id, { ...shot(id), type: 't',
    phone: { w: 10, h } }];
  const two = { first: { groups: [group('MubinFlow - Insurance Brokers',
    ['b1', 'b2']), group('MubinFlow - Marketing', ['m1'])] },
  screens: Object.fromEntries([s('b1', 14), s('b2', 18), s('m1', 14),
    s('m1-ar', 18)]), captures: ['b1', 'b2', 'm1'].map((id) => ({ id,
    product: id[0] === 'b' ? 'MubinFlow - Insurance Brokers'
      : 'MubinFlow - Marketing' })) };
  assert.deepEqual(scenePair(two, 'en').map((p) => p.id), ['b1', 'm1']);
  assert.deepEqual(scenePair(two, 'ar').map((p) => p.id), ['b2', 'm1']);
});

test('a product with no filed story does not undo the others\' pictures',
  () => {
    const told = { cover: { about: 'a' }, pictures: { a: { en: {
      src: 'img/told-about.png', w: 1600, h: 1000 } } } };
    const two = { first: { groups: ['Brokers', 'Marketing', 'Projects']
      .map((n) => group(n, [])) },
    stories: { Brokers: told, Marketing: told } };
    const html = storyFamily(two, 'en', 'About');
    assert.equal(html.match(/class="ab-one"/g).length, 2);
    assert.equal(storyFamily({ ...two, stories: { Brokers: told } }, 'en',
      'About'), null);
  });
