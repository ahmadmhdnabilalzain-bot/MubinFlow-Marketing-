// Review of the three-product site (4vd): one test a fault found and
// mended. A made order with a product added later. Nothing is sent.
import './lib/gate-testkit.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import {
  actionsOn, callsOf, ctaFaults, ctaRule, secondAr,
} from './lib/site-cta.mjs';
import { answerOf } from './lib/site-return-page.mjs';
import { LINES } from './lib/site-arabic-fields.mjs';
import { factsOf } from './lib/site-facts.mjs';
import { madeSiteOrder } from './lib/made-site.mjs';
import { productFaults } from './lib/site-launch-step.mjs';
import { pageRows } from './lib/site-rows.mjs';

const ROOMS = 'Nakhla - Rooms';
const ADDED = { date: '2026-12-12', by: 'The client', said: 'Add Rooms.',
  changes: [{ kind: 'product', action: 'add', status: 'live', name: ROOMS },
    { kind: 'service', action: 'change', name: `Actions: ${ROOMS}`,
      to: 'Book a walkthrough, through the site form' }] };
const { order: TWO } = await madeSiteOrder();
const ORDER = { ...TWO, amendments: [...TWO.amendments, ADDED] };
const f = factsOf(ORDER);
const NAMES = f.live;
const KEYS = ['ctaLabel', 'ctaLabel2', 'ctaLabel3'];

test('5bi: an added product\'s button is its amendment\'s', () => {
  const p = f.products.find((x) => x.name === ROOMS);
  assert.equal(p.kind, 'contact');
  assert.equal(p.label, 'Book a walkthrough');
  assert.doesNotMatch(f.problems?.join() ?? f.conflicts.join(),
    /states the action of Nakhla - Rooms/);
});

test('5bi: home carries a button for each of the three', () => {
  const acts = actionsOn('Home', f);
  assert.deepEqual(acts.map((p) => p.name).sort(), [...NAMES].sort());
  assert.match(ctaRule('Home', f), /ctaLabel3/);
  assert.match(secondAr('Home', f), /ctaLabel3Ar/);
  const en = Object.fromEntries(acts.map((p, i) => [KEYS[i], p.label]));
  assert.deepEqual(ctaFaults('Home', f, en), []);
  assert.equal(ctaFaults('Home', f, { ...en, ctaLabel3: '' }).length, 1);
  const ar = Object.fromEntries(acts.map((p, i) => [`${KEYS[i]}Ar`, 'x']));
  const calls = callsOf('Home', f, en, ar);
  assert.equal(calls.length, 3);
  assert.ok(calls.some((c) => c.destination
    === '/contact?product=rooms#form'));
  const back = answerOf({ callsToAction: calls, seo: {} });
  assert.deepEqual([back.ctaLabel3, back.ctaLabel3Ar],
    [en.ctaLabel3, 'x']);
  assert.ok(LINES.includes('ctaLabel3Ar'));
});

test('5bi: the brief never says "both" of three products', () => {
  const home = pageRows({ ...f, pages: ['Home'] });
  assert.doesNotMatch(JSON.stringify(home), /[Bb]oth live/);
});

const SLUGS = ['stock', 'bookings', 'rooms'];
const built = (rooms) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ros-'));
  const nav = `<nav id="site-menu">${SLUGS.map((s) =>
    `<a href="/en/${s}">x</a>`).join('')}</nav>`;
  const select = `<select name="product">${SLUGS.map((s) =>
    `<option value="${s}">x</option>`).join('')}</select>`;
  const put = (name, main) => fs.writeFileSync(path.join(dir, 'build', 'en',
    name), `${nav}<main>${main}</main>`);
  fs.mkdirSync(path.join(dir, 'build', 'en'), { recursive: true });
  const stock = f.products[0].label;
  put('stock.html', `<a href="/en/contact?product=stock">${stock}</a>`);
  put('bookings.html', `<a href="/x">${f.products[1].label}</a>`);
  put('rooms.html', rooms);
  put('contact.html', select);
  return productFaults({ ...ORDER, records: [...ORDER.records,
    { artifact: 'website-build', buildDir: 'build' }] },
  path.join(dir, 'order.json')).join('\n');
};
const link = (label) => '<a href="/en/contact?product=rooms#form">'
  + `${label}</a>`;

test('5bi: each product page\'s rules hold at the build and launch', () => {
  assert.equal(built(link('Book a walkthrough')), '');
  assert.match(built(`Coming soon ${link('Book a walkthrough')}`),
    /coming/);
  assert.match(built(link('Book a demo')), /not "Book a walkthrough"/);
  assert.match(built('Book a walkthrough'), /does not choose/);
});
