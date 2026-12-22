// A filed legal text that names what the client does not offer is shown
// as a question with a cut proposed; the text itself is never rewritten.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  changesPage, legalChangeFaults, legalChanges, legalOpenItems,
  legalQuestions, onlyCuts,
} from './lib/site-legal-offer.mjs';

const EN = 'The screens, payslip and other figures use demo data.';
const AR = 'الشاشات وقسيمة الراتب والأرقام الأخرى تجريبية.';
const facts = (more = {}) => ({ legal: { terms: { en: EN, ar: AR } },
  live: ['Flow - Brokers'], products: [], offerWords: 'Brokerage work.',
  ...more });
const cuts = { english: 'The screens and other figures use demo data.',
  arabic: 'الشاشات والأرقام الأخرى تجريبية.' };
const ctx = (said) => ({ cacheDir: fs.mkdtempSync(path.join(os.tmpdir(),
  'legal-')), seat: async ({ step }) => JSON.stringify({ to: said
  ?? cuts[step.split('-')[3]] }) });

test('a named data the client does not offer is a question', () => {
  const found = legalQuestions(facts());
  assert.deepEqual(found.map((q) => [q.language, q.names]),
    [['english', ['payslip']], ['arabic', ['payslip']]]);
});

test('data the signed brief offers raises nothing', () => {
  assert.deepEqual(legalQuestions(facts({ offerWords:
    'Payslip and payroll work.' })), []);
});

test('a product that is not live is a question', () => {
  const f = facts({ legal: { terms: { en: 'Flow - Clinics stores it.' } } });
  assert.deepEqual(legalQuestions(f)[0].names, ['Flow - Clinics']);
});

test('a proposal only takes words out, in both languages', async () => {
  const changes = await legalChanges(ctx(), facts());
  assert.deepEqual(changes.map((c) => c.to), [cuts.english, cuts.arabic]);
  assert.equal(changes[0].from, EN);
  assert.equal(legalOpenItems(changes).length, 1);
  assert.match(changesPage(changes).english, /Now:.*\nProposed:/);
  assert.equal(onlyCuts('a b c', 'a c'), true);
  assert.equal(onlyCuts('a b c', 'a d c'), false);
});

test('a rewrite, or a cut that keeps the name, is refused', async () => {
  for (const said of ['All figures are invented.', EN]) {
    await assert.rejects(legalChanges(ctx(said), facts()), /legal-fix/);
  }
});

test('a copy that leaves a question out is refused', async () => {
  const f = facts();
  assert.equal(legalChangeFaults(f, {}).length, 2);
  const body = { legalChanges: await legalChanges(ctx(), f) };
  assert.deepEqual(legalChangeFaults(f, body), []);
});
