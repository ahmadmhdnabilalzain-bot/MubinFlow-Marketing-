// The guard on the first screen's words: passes as made, refuses a
// changed English or a faulty Arabic line.
import { FROZEN } from './lib/website-order.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { guardFaults } from './lib/site-guard.mjs';
import { contentOf } from './lib/site-client.mjs';
import { beforeProjects } from './lib/before-projects.mjs';
import { byLanguage } from './lib/site-page-text.mjs';

const ORDER = `${FROZEN}/order.json`;
const refused = (cut) => {
  const order = beforeProjects(JSON.parse(fs.readFileSync(ORDER, 'utf8')));
  const doc = JSON.parse(fs.readFileSync(
    'lab/w-site-docs/samples/website-copy.json', 'utf8'));
  doc.body = byLanguage('website-copy', doc.body);
  delete doc.body.firstScreen.liveMark; // 5bk
  cut(doc.body.firstScreen, doc.body);
  return guardFaults(order, 'website-copy', doc).join('\n');
};
const hole = (name, cut, what) => test(name, () => {
  assert.match(refused(cut), what);
});

test('the first screen as made passes', () => {
  assert.equal(refused(() => {}), '');
});
hole('no first screen', (s, b) => { delete b.firstScreen; }, /firstScreen/);
hole('headline reworded', (s) => { s.headline.en = 'Buy now.'; },
  /headline: en/);
hole('lead cut', (s) => { s.lead.en = s.lead.en.split('.')[0]; }, /lead: en/);
hole('an action dropped', (s) => { s.actions.pop(); }, /actions/);
hole('an action renamed', (s) => { s.actions[0].label.en = 'Buy'; },
  /action-1: en/);
hole('a menu word dropped', (s) => { s.menu.pop(); }, /menu/);
hole('the demo label changed', (s) => { s.demoLabel.en = 'Real data'; },
  /demoLabel: en/);
test('a readiness mark is left to the rule read, not refused', () => {
  assert.equal(refused((s) => { s.lead.en += ' Live mark.'; })
    .includes('5bk'), false);
});
hole('a product dropped', (s) => { s.products.pop(); }, /products/);
hole('an Arabic line emptied', (s) => { s.lead.ar = 'none'; }, /lead: ar/);
hole('an Arabic action loses the name', (s) => {
  s.actions[0].label.ar = 'احجزوا عرضًا'; }, /action-1: ar/);
hole('a reply time on the screen', (s) => {
  s.demoLabel.ar = 'سنرد خلال يوم واحد'; }, /demoLabel: ar/);
hole('the screen headline differs from the page', (s) => {
  s.headline.ar = 'شاهد أنظمة أعمال متكاملة مبنية للعمل الذي تؤديه.'; },
/headline: ar/);

test('the client reads the first screen before approving it', () => {
  const body = byLanguage('website-copy', JSON.parse(fs.readFileSync(
    'lab/w-site-docs/samples/website-copy.json', 'utf8')).body);
  const [first] = contentOf('website-copy', body).pages;
  assert.equal(first.heading, 'First screen');
  const s = body.firstScreen;
  for (const line of [s.headline, s.lead, s.demoLabel, s.menu[1],
    s.actions[0].label]) {
    assert.ok(first.english.includes(line.en), line.en);
    assert.ok(first.arabic.includes(line.ar), line.ar);
  }
});

hole('a turn line changed after writing', (_s, b) => {
  b.turns[0].line.ar = 'سنرد خلال يوم واحد'; }, /turns: 1: ar/);
