// 4zd: a document a client gave reaches every seat as filed facts with
// its source, or the service turns red naming it.
import './lib/own-site-fixture.mjs';
import './lib/ts-load.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { marketingDossierAdd }
  from '../packages/contract/src/marketing-dossier-ops.ts';
import { marketingDossierFor }
  from '../packages/contract/src/marketing-dossier-read.ts';
import { marketingEmptyDossier }
  from '../packages/contract/src/marketing-dossier.ts';
import { briefWithProfile, readDossier }
  from './lib/client-dossier.mjs';
import { OWN, ownProfile } from './lib/social-own-order.mjs';
import { claimFaults } from './lib/social-positioning.mjs';
import { pageFacts, SETS } from './lib/social-own-products.mjs';

const AT = '2026-12-22T10:00:00.000Z';
const held = () => marketingDossierAdd(marketingEmptyDossier('a'), [
  { area: 'product', say: 'Payroll with producer commission.',
    product: 'Desk', source: { kind: 'document', ref: 'doc-1' } },
  { area: 'product', say: 'Trays for weddings.', product: 'Catering',
    source: { kind: 'document', ref: 'doc-2' } }], AT).dossier;




test('an open list of systems is never counted', () => {
  const p = SETS['Insurance Brokers'].positioning;
  assert.match(p.today[0].say, /payroll and many more/);
  const w = (headline) => ({ caption: { en: headline } });
  assert.match(claimFaults(w('Three systems. One client.'), p).join(),
    /never a number/);
  assert.match(claimFaults(w('Typed three times.'), p).join(), /number/);
  assert.deepEqual(claimFaults(w('Typed into every one.'), p), []);
});
