// 4zd: a document a client gave reaches every seat as filed facts with
// its source, or the service turns red naming it.
import './lib/ts-load.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { assertDocumentsGiven, documentFacts, lostFrom, withDocuments }
  from './lib/client-docs.mjs';
import { claimFaults } from './lib/social-positioning.mjs';
import { pageFacts, SETS } from './lib/social-own-products.mjs';

const read = () => '# Title\n\nSource: the owner\'s sheet.\n\n## Back\n\n'
  + '- Payroll with producer\n  commission.\n- Stock is counted daily.\n';

test('a document becomes facts with its source', () => {
  const got = documentFacts('docs/x.md', read);
  assert.deepEqual(got.map((f) => f.say),
    ['Payroll with producer commission.', 'Stock is counted daily.']);
  assert.match(got[0].source, /docs\/x\.md/);
});

test('seats not given a filed document turn red, naming it', () => {
  const brief = { facts: { proof: [] } };
  assert.throws(() => assertDocumentsGiven(brief, ['docs/x.md'], 'social',
    read), /social[\s\S]*docs\/x\.md/);
  assert.doesNotThrow(() => assertDocumentsGiven(
    withDocuments(brief, ['docs/x.md'], read), ['docs/x.md'], 'social',
    read));
});

test('what a fact sheet lost from the document is listed', () => {
  assert.deepEqual(lostFrom('Payroll with producer commission.',
    'Payroll with producer commission\nVAT on every ledger journal'),
  ['VAT on every ledger journal']);
});

test('our product\'s seats are given the owner\'s document', () => {
  const [file] = SETS['Insurance Brokers'].documents;
  assert.doesNotThrow(() => assertDocumentsGiven({ facts: { proof:
    pageFacts('Insurance Brokers') } }, [file], 'social'));
  const all = JSON.stringify(pageFacts('Insurance Brokers'));
  for (const lost of ['payslip', 'VAT on commission', 'one run', 'margin']) {
    assert.ok(all.includes(lost), lost);
  }
});

test('an open list of systems is never counted', () => {
  const p = SETS['Insurance Brokers'].positioning;
  assert.match(p.today[0].say, /payroll and many more/);
  const w = (headline) => ({ caption: { en: headline } });
  assert.match(claimFaults(w('Three systems. One client.'), p).join(),
    /never a number/);
  assert.match(claimFaults(w('Typed three times.'), p).join(), /number/);
  assert.deepEqual(claimFaults(w('Typed into every one.'), p), []);
});
