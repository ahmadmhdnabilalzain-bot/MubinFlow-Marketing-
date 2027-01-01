// The holes the reviews listed in the free guard: each one refused.
import { FROZEN } from './lib/website-order.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { guardFaults } from './lib/site-guard.mjs';
import { copyFaults, copyWordHits } from './lib/site-copy-gates.mjs';
import { clientWords } from './lib/site-client-words.mjs';
import { beforeProjects } from './lib/before-projects.mjs';
import { byLanguage } from './lib/site-page-text.mjs';
import { mock } from 'node:test';

// the filed samples' build list is due 2027-01-05, and a past date
// is refused: they are read on a day inside their own period
mock.timers.enable({ apis: ['Date'],
  now: Date.parse('2027-01-01T08:00:00Z') });

const ORDER = `${FROZEN}/order.json`;
const refused = (artifact, cut) => {
  const order = beforeProjects(JSON.parse(fs.readFileSync(ORDER, 'utf8')));
  const doc = JSON.parse(fs.readFileSync(
    `lab/w-site-docs/samples/${artifact}.json`, 'utf8'));
  doc.body = byLanguage(artifact, doc.body);
  cut(doc.body);
  return guardFaults(order, artifact, doc).join('\n');
};
const page = (body, p) => body.pages.find((x) => x.path === p);
const hole = (name, artifact, cut, what) => test(name, () => {
  assert.match(refused(artifact, cut), what);
});
const C = 'website-copy';

test('the samples as made pass', () => {
  for (const a of [C, 'website-brief', 'measurement-plan',
    'arabic-brand-sheet']) assert.equal(refused(a, () => {}), '', a);
});

hole('About loses Vision in English', C, (b) => { const p = page(b,
  '/about'); p.text.en.body = p.text.en.body.split('\n## ')[0]; }, /Vision/);
hole('About loses Vision in Arabic', C, (b) => { const p = page(b,
  '/about'); p.text.ar.body = p.text.ar.body
  .replace('## الرؤية', '## القسم'); },
/Vision/);
hole('Arabic footer dropped', C, (b) => { const p = page(b, '/');
  p.text.ar.body = p.text.ar.body.split('\n---')[0]; }, /footer/);
hole('home footer rule removed', C, (b) => { const p = page(b, '/');
  p.text.en.body = p.text.en.body.replace('\n---', ''); }, /footer/);
hole('a product page without its action', C, (b) => {
  page(b, '/insurance-brokers').callsToAction = [{ destination: '/about',
    label: { en: 'x', ar: 'x' } }]; }, /action/);
// LEDGER 5br: a claim word is a note to the rule read, not a refusal
test('a claim word added after writing is a note, not a refusal', () => {
  assert.equal(refused(C, (b) => { page(b, '/about').text.en.body
    += '\n\nWe are ISO certified.'; }), '');
  assert.ok(copyWordHits('We are ISO certified.')
    .some((h) => h.why.includes('compliance claim')));
});
hole('a rival named after writing', C, (b) => {
  page(b, '/about').text.en.body
    += '\n\nUnlike Odoo, it is whole.'; }, /rival/);
hole('a reply time promised', C, (b) => {
  page(b, '/contact').text.en.body += '\n\nWe reply in one working day.'; },
/time promise/);
hole('a reply time promised in Arabic', C, (b) => {
  page(b, '/contact').text.ar.body += '\n\nسنرد عليكم خلال يوم عمل واحد.'; },
/time promise/);
hole('singular address', C, (b) => {
  page(b, '/contact').text.ar.body += '\n\nيسعدنا التواصل، نشاطك يهمنا.'; },
/singular/);
hole('singular address on the sheet sample', 'arabic-brand-sheet', (b) => {
  b.register.channels[0].sampleLine = 'حدّثنا عن نشاطك التجاري.'; },
/singular/);
hole('the Vision sentence reworded', 'website-brief', (b) => {
  const p = b.pages.find((x) => x.name === 'About');
  p.sections = p.sections.map((s) => s.replace('We aim to be', 'We are')); },
/Vision/);
hole('one page put off', 'website-brief', (b) => {
  b.pages.find((x) => x.name === 'About').priority = 'should'; }, /priority/);
hole('an event renamed', 'measurement-plan', (b) => {
  b.events.list[0].event = 'form_opened'; }, /event/);
hole('an amendment number left in', 'website-brief', (b) => {
  b.limits.outOfScope.push('No roadmap (Amendment 11)'); }, /amendment/i);

test('amendment numbers are stripped from what is read', () => {
  assert.deepEqual(clientWords({ a: ['No price (Amendments 9, 12)',
    'Whole (Amendment 8).'] }), { a: ['No price', 'Whole.'] });
});

test('a reply time the signed brief states is allowed', () => {
  const said = { offer: 'We reply within one working day.' };
  assert.equal(copyFaults({ english: said.offer }, said)
    .filter((f) => /time promise/.test(f.fault)).length, 0);
});

test('a reference with words keeps the words', () => {
  assert.equal(clientWords('Start to Contact (Amendment 5: it opens the app)'),
    'Start to Contact (it opens the app)');
});
