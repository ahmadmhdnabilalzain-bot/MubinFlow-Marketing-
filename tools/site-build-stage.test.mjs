// The first screen: refused while any signed word is missing, and each
// screen cut to its content so it can be read.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { actionLink, stageFaults, stageHero, stageScript }
  from './lib/site-build/stage.mjs';
import { homeCount } from './lib/site-build/pages/clicks.mjs';
import { scriptOf } from './lib/site-build/pages/script.mjs';
import { CLIENT_APP } from './lib/site-cta.mjs';
import { contentBox } from './lib/site-build/crop.mjs';
import { stageOf } from './lib/site-build/stage-words.mjs';
import { stageBelow, stageClose } from './lib/site-build/stage-scenes.mjs';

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

test('a home button counts under its product, and the script agrees', () => {
  const ctx = { events: [{ event: 'marketing_start_clicked' }],
    first: { groups: [{ ...group, product: both('Marketing'),
      to: CLIENT_APP }] } };
  const home = { key: 'home', name: 'Home' };
  const [g] = ctx.first.groups;
  const html = actionLink(g, { lang: 'en', links: ['#a'],
    count: (grp) => homeCount(grp, ctx) }, 0, 'btn');
  assert.match(html, /data-mf-block="count"/);
  assert.match(html, /data-count="marketing_start_clicked"/);
  assert.match(scriptOf(home, ctx), /sendBeacon/);
});

test('the answer paragraph stays on the page when the first screen has '
  + 'its own line', () => {
  const lead = [{ k: 'h1', t: 'H' }, { k: 'p', t: 'The answer.' }];
  const p = { lang: 'en', about: ['#a'], screens: {}, links: ['#a'],
    first: { lead: both('Short line.'), groups: [group] } };
  const sections = [[{ k: 'h2', t: 'What' }, { k: 'p', t: 'Text.' }]];
  assert.match(stageBelow(sections, p, lead), /The answer\./);
  const same = { ...p, first: { groups: [group] } };
  assert.doesNotMatch(stageBelow(sections, same, lead), /The answer\./);
});

const css = () => fs.readFileSync(new URL('./lib/site-build/stage.css',
  import.meta.url), 'utf8');

test('each stack leads with its first screen, and none waits to load',
  () => {
    const screen = { src: 's.png', w: 20, h: 10 };
    const html = stageHero([{ k: 'h1', t: 'H' }], { lang: 'en',
      links: ['#a'], screens: { a: screen, b: screen },
      first: { groups: [{ ...group, screens: ['a', 'b'] }] } });
    assert.deepEqual(html.match(/data-screen="\w+"/g),
      ['data-screen="a"', 'data-screen="b"']);
    assert.doesNotMatch(html, /loading="lazy"/);
    assert.equal(html.match(/fetchpriority="high"/g).length, 1);
    assert.match(html, /data-screen="a">[^>]*fetchpriority/);
  });

test('each of the six picked screens has its own readable cut', () => {
  for (const id of ['broker-home', 'company-fleet', 'company-medical',
    'client-claims', 'marketing-content-calendar', 'marketing-concepts']) {
    assert.ok(css().includes(`[data-screen=${id}] img{`), id);
  }
});

test('the stacks rest still: motion by choice, no mirror images', () => {
  const [still, moving] = css()
    .split('@media(prefers-reduced-motion:no-preference)');
  assert.doesNotMatch(still, /animation|transition|translate/);
  assert.doesNotMatch(css(), /box-reflect/);
  for (const [, frames] of moving.matchAll(/@keyframes [\w-]+\{(.*?\})\}/gs)) {
    assert.doesNotMatch(frames.replace(
      /(transform|rotate|scale):[^;}]+|from|to/g, ''),
      /[a-z-]+:/);
  }
});

test('the concepts picture is taken as filed, so no idea is cut', () => {
  const screen = { src: 'assets/marketing-concepts-cut.png', w: 16, h: 10 };
  const html = stageHero([{ k: 'h1', t: 'H' }], { lang: 'en', links: ['#a'],
    screens: { 'marketing-concepts': screen },
    first: { groups: [{ ...group, screens: ['marketing-concepts'] }] } });
  assert.match(html, /src="assets\/marketing-concepts\.png"/);
});

test('the depth follows a mouse only, and rests when it leaves', () => {
  const set = {};
  const on = {};
  const hero = { addEventListener: (k, f) => { on[k] = f; },
    style: { setProperty: (k, v) => { set[k] = v; } },
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 100,
      height: 50 }) };
  const media = { matches: false };
  new Function('document', 'matchMedia', stageScript)(
    { querySelector: () => hero }, () => media);
  on.pointermove({ pointerType: 'touch', clientX: 100, clientY: 50 });
  assert.deepEqual(set, {});
  on.pointermove({ pointerType: 'mouse', clientX: 100, clientY: 0 });
  assert.deepEqual(set, { '--px': '1.000', '--py': '-1.000' });
  on.pointerleave();
  assert.deepEqual(set, { '--px': 0, '--py': 0 });
  media.matches = true;
  on.pointermove({ pointerType: 'mouse', clientX: 100, clientY: 50 });
  assert.deepEqual(set, { '--px': 0, '--py': 0 });
});
