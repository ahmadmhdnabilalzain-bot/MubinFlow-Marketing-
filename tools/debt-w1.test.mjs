// Tests for owner rules whose enforcement was owed (W-DEBT, ledger
// debt): 4vl (invoice issuer), 4um (profile study), each with a planted
// fault that the check must refuse.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { loadReasons, realAddresses } from './lib/real-addresses.mjs';

const root = new URL('..', import.meta.url).pathname;
const REASONS = loadReasons(root);
const read = (f) => fs.readFileSync(`${root}${f}`, 'utf8');
const tracked = (...dirs) => execFileSync('git', ['ls-files', ...dirs],
  { cwd: root, encoding: 'utf8', maxBuffer: 1 << 26 }).split('\n')
  .filter(Boolean);

// ---- 4vl: the licence stays private; the contact is set on the host.
// The real contact is set on the host and is never written here; the
// address below is an invented stand-in.
const CONTACT = new RegExp('invoice\\.contact@' + 'example\\.com', 'i');
/** Shipped files (code and config) that hold the invoice contact. */
export const contactLeaks = (files) => files.filter(({ text }) =>
  CONTACT.test(text)).map((f) => f.path);
/** True when the private folder is ignored by git. */
export const privateIgnored = (gitignore) => gitignore.split('\n')
  .some((l) => l.trim() === 'lab/private/');
/** The issuer holds the Arabic trade name and reads the contact from
 * the host's environment only. */
export function issuerFaults(src) {
  const out = [];
  if (!/nameAr: "كوتس دن للتكنولوجيا"/.test(src)) out.push('no Arabic name');
  if (!/env\["MARKETING_INVOICE_CONTACT"\]/.test(src)) {
    out.push('contact not read from the environment');
  }
  if (!/placeholder: !contact/.test(src)) out.push('no incomplete mark');
  return out;
}

test('4vl: no shipped file holds the invoice contact address', () => {
  const files = tracked('apps', 'packages', 'tools', 'jobs', 'skills')
    .filter((p) => /\.(m?[jt]sx?|json|mjs)$/.test(p))
    .map((p) => ({ path: p, text: read(p) }));
  assert.ok(files.length > 500, 'the shipped files were not found');
  assert.deepEqual(contactLeaks(files), []);
  assert.deepEqual(files.filter((f) => realAddresses(f.text, f.path,
    REASONS).length).map((f) => f.path), []);
});

test('4vl: the licence folder is git-ignored; the issuer is whole', () => {
  assert.ok(privateIgnored(read('.gitignore')));
  assert.deepEqual(issuerFaults(read('packages/signup/src/issuer.ts')), []);
});

test('planted 4vl: a leaked contact, an open folder, a weak issuer', () => {
  assert.deepEqual(contactLeaks([{ path: 'a.ts',
    text: 'const c = "Invoice.Contact@' + 'Example.com";' }]), ['a.ts']);
  const real = `${'billing'}@${'acme-trading.ae'}`;
  assert.deepEqual(realAddresses(real, 'a.ts', REASONS), [real]);
  assert.equal(privateIgnored('node_modules/\nlab/\n'), false);
  const src = read('packages/signup/src/issuer.ts');
  assert.deepEqual(issuerFaults(src.replace('كوتس دن للتكنولوجيا', 'x')),
    ['no Arabic name']);
  assert.deepEqual(issuerFaults(src.replaceAll('MARKETING_INVOICE_CONTACT',
    'OTHER')), ['contact not read from the environment']);
});

// ---- 4um: the profile study reads public profiles by our own means
// first, uses the best-measured model for each job, and files its
// measured comparison.
const STUDY = 'tools/social-study.mjs';
/** Faults of the study's record and wiring. */
export function studyFaults({ bakeoff, study, others }) {
  const out = [];
  for (const h of ['## Verdicts', '- **A, access.**', '- **B, models.**',
    '## A. Access probe']) {
    if (!bakeoff.includes(h)) out.push(`bake-off lacks ${h}`);
  }
  if (!/Gemini Flash watches/.test(study)) out.push('Gemini does not watch');
  if (!/embed/i.test(study)) out.push('no own read of the public profile');
  if (!/No frames reach Claude/.test(study)) out.push('frames reach Claude');
  if (others.some((t) => /scrape ?creators/i.test(t))) {
    out.push('a paid scrape is called before our own way fails');
  }
  return out;
}

const study = () => ({ bakeoff: read('docs/verification/social-study-'
  + 'bakeoff.md'), study: read(STUDY),
  others: tracked('tools').filter((p) => /^tools\/social-study[^/]*\.mjs$/
    .test(p) && p !== STUDY).map(read) });

test('4um: the study follows the measured split and our own read', () => {
  assert.deepEqual(studyFaults(study()), []);
});

test('planted 4um: each wrong wiring is named', () => {
  const s = study();
  assert.deepEqual(studyFaults({ ...s, bakeoff: '# empty' }).length, 4);
  assert.deepEqual(studyFaults({ ...s, study: s.study.replace(
    'Gemini Flash watches', 'Claude watches') }),
  ['Gemini does not watch']);
  assert.deepEqual(studyFaults({ ...s, others: [...s.others,
    'import { scrapeCreators } from "x"'] }),
  ['a paid scrape is called before our own way fails']);
});
