// No held-out exam text appears in any pack (LEDGER 4fb, 4fh). The
// exam papers and keys stay in the private exams repository, so this
// public repository cannot hold the text to compare with. Two checks:
// (1) a pack carries no exam-paper or marking-key material by its
// shape; (2) when HELDOUT_FINGERPRINTS names a JSON list of sha256
// fingerprints of 8-word runs from the private papers (made there,
// never here), no pack holds a run with such a fingerprint.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';

const SHAPES = [
  /^#+\s*(marking key|model answers?|answer key|mark scheme)\b/im,
  /\b(exam|screening) (paper|question) ?\d/i,
  /\bheld-out (exam|question|paper|answer)s?\b/i,
  /\bmarking key\b.{0,40}\bquestion \d/is,
];
const RUN = 8;

const words = (t) => t.toLowerCase().normalize('NFKC')
  .replace(/[^\p{L}\p{N}]+/gu, ' ').trim().split(' ').filter(Boolean);
const print = (ws) => crypto.createHash('sha256').update(ws.join(' '))
  .digest('hex');

/** Fingerprints of every RUN-word window of a text. */
export function prints(text) {
  const w = words(text); const out = new Set();
  for (let i = 0; i + RUN <= w.length; i++) {
    out.add(print(w.slice(i, i + RUN)));
  }
  return out;
}

/** Findings in one pack file: shapes, then fingerprint overlaps. */
export function leaks(text, known = new Set()) {
  const out = SHAPES.filter((r) => r.test(text)).map((r) => `shape ${r}`);
  for (const p of prints(text)) {
    if (known.has(p)) { out.push('fingerprint'); break; }
  }
  return out;
}

const packFiles = () => execFileSync('git', ['ls-files', '-z', 'skills'],
  { encoding: 'utf8', maxBuffer: 1 << 28 }).split('\0')
  .filter((f) => /\.(md|json|ya?ml|txt)$/.test(f) && fs.existsSync(f));

const knownPrints = () => {
  const p = process.env.HELDOUT_FINGERPRINTS;
  if (!p) return new Set();
  const list = JSON.parse(fs.readFileSync(p, 'utf8'));
  assert.ok(Array.isArray(list), 'HELDOUT_FINGERPRINTS is a JSON list');
  return new Set(list);
};

test('4fb: no pack holds exam-paper or marking-key material', () => {
  const known = knownPrints();
  const hits = [];
  for (const f of packFiles()) {
    for (const l of leaks(fs.readFileSync(f, 'utf8'), known)) {
      hits.push(`${f}: ${l}`);
    }
  }
  assert.deepEqual(hits, [], `held-out text in packs:\n${hits.join('\n')}`);
});

test('4fb: the check sees a planted paper, key and fingerprint', () => {
  const paper = 'Exam question 3: explain why a lookalike audience fails '
    + 'when the seed list is small and what you would test next.';
  assert.ok(leaks(paper).length > 0);
  assert.ok(leaks('## Marking key\n\nQ1 mentions reach and frequency')
    .length > 0);
  const known = prints(paper);
  assert.deepEqual(leaks('plain advice on seed lists'), []);
  const copied = 'We note that explain why a lookalike audience fails '
    + 'when the seed list is small, as taught.';
  assert.ok(leaks(copied, known).includes('fingerprint'));
});
