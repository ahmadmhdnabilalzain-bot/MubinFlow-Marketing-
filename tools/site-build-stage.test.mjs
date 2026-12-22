// The first screen: refused while any signed word is missing, and each
// screen cut to its content so it can be read.
import test from 'node:test';
import assert from 'node:assert/strict';
import { stageFaults } from './lib/site-build/stage.mjs';
import { contentBox } from './lib/site-build/crop.mjs';
import { stageOf } from './lib/site-build/stage-words.mjs';
import { stageClose } from './lib/site-build/stage-scenes.mjs';

const both = (t) => ({ en: t, ar: t });
const group = { product: both('A'), live: both('Live'), note: both('Demo'),
  line: both('Line'), action: both('Go'), screens: ['a'], to: '/a' };

test('a first screen with every word in both languages passes', () => {
  assert.deepEqual(stageFaults({ groups: [group] }, ['en', 'ar']), []);
});

test('a missing Arabic word is refused by name, never filled in', () => {
  const faults = stageFaults({ groups: [{ ...group,
    note: { en: 'Demo' } }] }, ['en', 'ar']);
  assert.deepEqual(faults,
    ['website-copy home: firstScreen group 1 has no ar "note"']);
});

test('a screen with side margins is cut; a full one is kept', async () => {
  const at = 'docs/briefs/site-v3-client/screens/insurance-brokers';
  const cut = await contentBox(`${at}/company-fleet.webp`);
  assert.ok(cut.width < 2880 * 0.7 && cut.left > 2880 * 0.15);
  assert.ok(cut.top > 0, 'the header bar goes with the margins');
  assert.equal(await contentBox(`${at}/broker-home.webp`), null);
});

const concept = { screenIds: ['home', 'claims', 'fleet', 'calendar'],
  motion: 'Two turns: home, fleet, claims in turn; then calendar.' };
const copy = { firstScreen: { headline: both('H'), lead: both('L'),
  products: ['Brokers', 'Marketing'], liveMark: both('Live'),
  demoLabel: both('Demo'), menu: [{ en: 'Home' }, { en: 'Products' },
    { en: 'About' }],
  actions: [{ product: 'Marketing', label: both('Start') },
    { product: 'Brokers', label: both('Book') }] } };
const pages = [{ key: 'home', copy: { callsToAction: [
  { destination: '/contact' }, { destination: '/marketing' }] } },
{ key: 'about' }];

test('the copy, concept and order make each product’s group', () => {
  const first = stageOf(copy, { pages, concept,
    assets: [{ id: 'calendar', product: 'Marketing' }] });
  const [brokers, marketing] = first.groups;
  assert.deepEqual(brokers.screens, ['home', 'fleet', 'claims']);
  assert.deepEqual(marketing.screens, ['calendar']);
  assert.equal(brokers.action.en, 'Book');
  assert.equal(marketing.to, '/marketing');
  assert.deepEqual(first.menu.map((m) => m.to),
    ['/', '/#products', '/about']);
});

test('no firstScreen in the copy gives no staged screen', () => {
  assert.equal(stageOf({}, { pages, concept }), null);
});

test('the closing repeats no picture and leads with a copy line', () => {
  const first = { headline: both('The line'), groups: [group, group] };
  const html = stageClose({ lang: 'en', first, links: ['/a', '/b'] });
  assert.ok(!html.includes('<img'));
  assert.match(html, /class="st-big">The line</);
  assert.equal(html.match(/class="btn/g).length, 2);
});
