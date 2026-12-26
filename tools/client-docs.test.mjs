// 4zd: a document a client gave reaches every seat as filed facts with
// its source, or the service turns red naming it.
import './lib/ts-load.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { assertDocumentsGiven, lostFrom } from './lib/client-docs.mjs';
import { marketingDossierAdd }
  from '../packages/contract/src/marketing-dossier-ops.ts';
import { marketingDossierFor }
  from '../packages/contract/src/marketing-dossier-read.ts';
import { marketingEmptyDossier }
  from '../packages/contract/src/marketing-dossier.ts';
import { briefWithProfile, readDossier }
  from './lib/client-dossier.mjs';
import { madeSocialOrder, POSITIONING } from './lib/made-social.mjs';
import { folderProfile } from './lib/social-order-folder.mjs';
import { claimFaults } from './lib/social-positioning.mjs';

const AT = '2026-12-22T10:00:00.000Z';
const held = () => marketingDossierAdd(marketingEmptyDossier('a'), [
  { area: 'product', say: 'Payroll with producer commission.',
    product: 'Desk', source: { kind: 'document', ref: 'doc-1' } },
  { area: 'product', say: 'Trays for weddings.', product: 'Catering',
    source: { kind: 'document', ref: 'doc-2' } }], AT).dossier;

test('seats not given a document of the profile turn red', () => {
  assert.throws(() => assertDocumentsGiven({ clientFacts: [] }, held(),
    'Desk', 'social'), /social[\s\S]*doc-1/);
  assert.doesNotThrow(() => assertDocumentsGiven({ clientFacts:
    [{ say: 'Payroll with producer commission.' }] }, held(), 'Desk',
  'social'));
});

test('what a fact sheet lost from the document is listed', () => {
  assert.deepEqual(lostFrom('Payroll with producer commission.',
    'Payroll with producer commission\nVAT on every ledger journal'),
  ['VAT on every ledger journal']);
});

test('a social order is given the document from the profile',
  async () => {
    const made = madeSocialOrder();
    const records = folderProfile(undefined, made.dir);
    const was = await records.get('client-dossier', made.client);
    await records.put('client-dossier', made.client, marketingDossierAdd(
      was, [{ area: 'product', say: 'Payslip in one run, per branch.',
        product: 'Desk', source: { kind: 'document', ref: 'doc-9' } }],
      AT).dossier);
    const brief = await briefWithProfile(records, made.client,
      { business: 'Nakhla' }, { product: 'Desk' });
    const dossier = await readDossier(records, made.client);
    assertDocumentsGiven(brief, dossier, 'Desk', 'social');
    assert.match(JSON.stringify(brief.clientFacts), /Payslip in one run/);
  });

test('an open list of systems is never counted', () => {
  const p = POSITIONING;
  assert.match(p.today[0].say, /payroll and many more/);
  const w = (headline) => ({ caption: { en: headline } });
  assert.match(claimFaults(w('Three systems. One client.'), p).join(),
    /never a number/);
  assert.match(claimFaults(w('Typed three times.'), p).join(), /number/);
  assert.deepEqual(claimFaults(w('Typed into every one.'), p), []);
});
