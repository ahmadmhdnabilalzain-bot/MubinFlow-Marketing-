// LEDGER 4vj: the trade licence document itself never goes in this
// public repository (the invoice carries only its number).
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';

const DOC = /\.(pdf|jpe?g|png|webp|heic|tiff?|docx?)$/i;
const NAMED = /licen[cs]e|trade[-_ ]?lic|\bDET\b|\bTDL\b/i;

/** Tracked paths that look like a licence document. */
export const licenceFiles = (paths) => paths.filter((p) => DOC.test(p)
  && NAMED.test(p.split('/').pop()));

const tracked = () => execFileSync('git', ['ls-files'],
  { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }).split('\n')
  .filter(Boolean);

test('4vj: no trade licence document is tracked in the repository', () => {
  assert.deepEqual(licenceFiles(tracked()), []);
});

test('planted 4vj: a licence scan or PDF is found, other files not', () => {
  const paths = ['docs/trade-licence.pdf', 'x/DET-1633275.jpg',
    'docs/licence-text.md', 'site-v2/public/brand/logo.png'];
  assert.deepEqual(licenceFiles(paths),
    ['docs/trade-licence.pdf', 'x/DET-1633275.jpg']);
});
