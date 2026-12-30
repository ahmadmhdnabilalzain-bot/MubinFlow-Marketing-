// Review of W-OWN-SITE-PROJECTS (4vd): one test a fault found and mended.
// The order as it stands, not a two-product copy of it. Nothing is sent.
import { LIVE } from './lib/website-order.mjs';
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
import { ownSiteProductFaults } from './lib/site-launch-step.mjs';
import { pageRows } from './lib/site-rows.mjs';

const ORDER = JSON.parse(fs.readFileSync(
  `${LIVE}/order.json`, 'utf8'));
const f = factsOf(ORDER);
const NAMES = f.live;
const KEYS = ['ctaLabel', 'ctaLabel2', 'ctaLabel3'];

test('5bi: the Projects button is the amendment\'s walkthrough', () => {
  const p = f.products.find((x) => /Projects/.test(x.name));
  assert.equal(p.kind, 'contact');
  assert.equal(p.label, 'Book a walkthrough');
  assert.doesNotMatch(f.problems?.join() ?? f.conflicts.join(),
    /states the action of MubinFlow - Projects/);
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
    === '/contact?product=projects#form'));
  const back = answerOf({ callsToAction: calls, seo: {} });
  assert.deepEqual([back.ctaLabel3, back.ctaLabel3Ar],
    [en.ctaLabel3, 'x']);
  assert.ok(LINES.includes('ctaLabel3Ar'));
});

test('5bi: the brief never says "both" of three products', () => {
  const home = pageRows({ ...f, pages: ['Home'] });
  assert.doesNotMatch(JSON.stringify(home), /[Bb]oth live/);
});

const SLUGS = ['insurance-brokers', 'marketing', 'projects'];
const built = (projects) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ros-'));
  const nav = `<nav id="site-menu">${SLUGS.map((s) =>
    `<a href="/en/${s}">x</a>`).join('')}</nav>`;
  const select = `<select name="product">${SLUGS.map((s) =>
    `<option value="${s}">x</option>`).join('')}</select>`;
  const put = (name, main) => fs.writeFileSync(path.join(dir, 'build', 'en',
    name), `${nav}<main>${main}</main>`);
  fs.mkdirSync(path.join(dir, 'build', 'en'), { recursive: true });
  put('insurance-brokers.html', '');
  put('marketing.html', '');
  put('projects.html', projects);
  put('contact.html', select);
  return ownSiteProductFaults({ ...ORDER, records: [...ORDER.records,
    { artifact: 'website-build', buildDir: 'build' }] },
  path.join(dir, 'order.json')).join('\n');
};
const link = (label) => '<a href="/en/contact?product=projects#form">'
  + `${label}</a>`;

test('5bi: the Projects page rules hold at the build and launch', () => {
  assert.equal(built(link('Book a walkthrough')), '');
  assert.match(built(`AED 900 ${link('Book a walkthrough')}`), /price/);
  assert.match(built(`Coming soon ${link('Book a walkthrough')}`),
    /coming/);
  assert.match(built(link('Book a demo')), /Book a walkthrough/);
});
