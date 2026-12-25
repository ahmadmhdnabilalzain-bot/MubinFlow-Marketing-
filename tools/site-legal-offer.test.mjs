// A filed legal text that names what the client does not offer is shown
// as a question with a cut proposed; the text itself is never rewritten.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  changesPage, dataAsks, legalChangeFaults, legalChanges, legalOpenItems,
  legalQuestions, onlyCuts,
} from './lib/site-legal-offer.mjs';
import { settledSaid } from './lib/site-testkit.mjs';
import { codeChanges, quotedPrivacy } from './lib/site-legal-subjects.mjs';

const EN = 'The screens, payslip and other figures use demo data.';
const AR = 'الشاشات وقسيمة الراتب والأرقام الأخرى تجريبية.';
const GONE = 'Flow - Clinics and Flow - Brokers store it.';
const GONE_AR = 'يحفظه Flow - Clinics و Flow - Brokers.';
const facts = (more = {}) => ({ legal: { terms: { en: GONE, ar: GONE_AR } },
  live: ['Flow - Brokers'], products: [], offerWords: 'Brokerage work.',
  ...more });
const data = (more = {}) => facts({ legal: { terms: { en: EN, ar: AR } },
  ...more });
const cuts = { english: 'and Flow - Brokers store it.',
  arabic: 'يحفظه و Flow - Brokers.' };
const ctx = (said) => ({ cacheDir: fs.mkdtempSync(path.join(os.tmpdir(),
  'legal-')), seat: async ({ step, task }) => (step === 'talk-legal-read'
  ? settledSaid(task) : JSON.stringify({ to: said
    ?? cuts[step.split('-')[3]] })) });

test('data no source mentions is asked, never cut', async () => {
  const f = data();
  assert.deepEqual(legalQuestions(f), []);
  assert.deepEqual(await legalChanges(ctx(), f), []);
  assert.deepEqual(dataAsks(f), [{ page: 'terms', names: ['payslip'] }]);
  const [item] = legalOpenItems(f, []);
  assert.match(item, /do you offer it\?/);
  assert.doesNotMatch(item, /do not offer|not live/);
});

test('data a filed source or the brief mentions raises nothing', () => {
  assert.deepEqual(dataAsks(data({ sourced: ['payslip'] })), []);
  assert.deepEqual(dataAsks(data({ offerWords: 'Payslip work.' })), []);
});

test('a product that is not live is cut in both languages', async () => {
  const f = facts();
  const changes = await legalChanges(ctx(), f);
  assert.deepEqual(changes.map((c) => c.to), [cuts.english, cuts.arabic]);
  assert.equal(changes[0].from, GONE);
  assert.equal(legalOpenItems(f, changes).length, 1);
  assert.match(changesPage(changes).english, /Now:.*\nProposed:/);
  assert.equal(onlyCuts('a b c', 'a c'), true);
  assert.equal(onlyCuts('a b c', 'a d c'), false);
});

test('a rewrite, or a cut that keeps the name, is refused', async () => {
  for (const said of ['All figures are invented.', GONE]) {
    await assert.rejects(legalChanges(ctx(said), facts()), /legal-fix/);
  }
});

test('a missing change, or words of another\'s, is refused', async () => {
  const f = facts();
  assert.equal(legalChangeFaults(f, {}).length, 2);
  const changes = await legalChanges(ctx(), f);
  assert.deepEqual(legalChangeFaults(f, { legalChanges: changes }), []);
  const added = [...changes, { ...changes[0], to: `${GONE} And more.` }];
  assert.match(legalChangeFaults(f, { legalChanges: added })[0],
    /adds words/);
});

test('the privacy text takes the product with fixed words only', async () => {
  const from = 'Your message and the subject you choose.';
  const f = facts({ live: ['Flow - Brokers', 'Flow - Clinics'],
    legal: { privacy: { en: from } } });
  const [change] = await legalChanges(ctx(), f);
  assert.equal(change.to,
    'Your message, the product and the subject you choose.');
  assert.equal(change.why, 'product');
  assert.deepEqual(legalChangeFaults(f, { legalChanges: [change] }), []);
});

test('a quoted subject the form lacks is renamed; privacy is kept', () => {
  const f = facts({ legal: { terms: { en: 'Use the form and choose '
    + '\'Something else\'.' }, privacy: { en: 'Choose \'Privacy request\' '
    + 'in the form.' } } });
  assert.deepEqual(codeChanges(f).map((c) => c.to),
    ['Use the form and choose \'Enquiry\'.']);
  assert.equal(quotedPrivacy(f).en, 'Privacy request');
});
