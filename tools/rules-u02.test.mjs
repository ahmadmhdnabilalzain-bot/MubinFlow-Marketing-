// LEDGER 3c (public repository) and 3g (every changeable fact is
// sourced). 3k (no helper agents) is session conduct: see the report.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { checkUntaggedFacts } from './lib/citations.mjs';
import { loadPacks } from './lib/config.mjs';
import { loadContext } from './lib/context.mjs';
import { scanText } from './secret-scan.test.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');

// ---- 3c: no client names, no keys in a public repository ----
// sha256 of a lower-case client name or two-word name. Names are never
// written here; the lead adds the hash when a client signs.
export const CLIENT_HASHES = new Set([]);

const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');

/** Client-name hashes found in a text: word and word-pair hashes. */
export function clientHits(text, hashes = CLIENT_HASHES) {
  const words = text.toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];
  const hits = new Set();
  for (let i = 0; i < words.length; i += 1) {
    for (const g of [words[i], `${words[i]} ${words[i + 1]}`]) {
      if (hashes.has(sha(g))) hits.add(sha(g).slice(0, 8));
    }
  }
  return [...hits];
}

const tracked = () => execFileSync('git', ['ls-files', '-z'],
  { encoding: 'utf8', maxBuffer: 1 << 28 }).split('\0').filter(Boolean);

test('3c: no tracked file names a client on the hashed list', () => {
  const hits = [];
  for (const f of tracked()) {
    const file = path.join(ROOT, f);
    if (!fs.existsSync(file)) continue;
    const buf = fs.readFileSync(file);
    if (buf.includes(0)) continue;
    for (const h of clientHits(buf.toString('utf8'))) hits.push(`${f}: ${h}`);
  }
  assert.deepEqual(hits, []);
});

test('3c: a planted client name is found; other text is not', () => {
  const list = new Set([sha('acme trading')]);
  assert.equal(clientHits('We built it for Acme Trading.', list).length, 1);
  assert.equal(clientHits('We built it for a florist.', list).length, 0);
});

test('3c: a planted key is found by the key scan', () => {
  const key = `AIza${'a1B2c3D4e5'.repeat(4)}`;
  assert.equal(scanText(`const k = "${key}";`).length, 1);
});

// ---- 3g: a limit, price or law statement is sourced or tagged ----
const ctxOf = (text) => ({
  md: [{ rel: 'x.md', lines: text.split('\n') }],
  show: (r) => `skills/p/${r}`,
});

test('3g: an untagged limit line is a problem', () => {
  const p = checkUntaggedFacts(ctxOf('The caption limit is 2,200 characters.'));
  assert.equal(p.length, 1);
  assert.equal(p[0].line, 1);
});

test('3g: [S#], [judgment] or [unverified] in the paragraph clears it', () => {
  for (const tag of ['[S3]', '[judgment]', '[unverified]']) {
    const t = `The caption limit is 2,200 characters. ${tag}`;
    assert.deepEqual(checkUntaggedFacts(ctxOf(t)), []);
  }
  const para = 'The fee is AED 500.\nIt was checked.  [S1]';
  assert.deepEqual(checkUntaggedFacts(ctxOf(para)), []);
});

test('3g: a tag in another paragraph does not clear it', () => {
  const t = 'Fee is AED 500.\n\nOther text [S1]';
  assert.equal(checkUntaggedFacts(ctxOf(t)).length, 1);
});

test('3g: headings, fences and plain numbers are left alone', () => {
  assert.deepEqual(checkUntaggedFacts(ctxOf('# Fee limit 500 AED')), []);
  assert.deepEqual(checkUntaggedFacts(ctxOf('```\nlimit 5 MB\n```')), []);
  assert.deepEqual(checkUntaggedFacts(ctxOf('Use 3 steps.')), []);
});

// Packs written before this lint carry untagged lines. The count can
// only fall: tag a fact, then lower the number; never raise it.
export const FROZEN_UNTAGGED = 896;

test('3g: untagged fact lines in the real packs never grow', () => {
  const packs = loadPacks(ROOT);
  let total = 0;
  for (const id of Object.keys(packs)) {
    const packDir = path.join(ROOT, 'skills', id);
    if (!fs.existsSync(packDir)) continue;
    const ctx = loadContext({
      root: ROOT, packDir, id, cfg: packs[id], packs,
    });
    total += checkUntaggedFacts(ctx).length;
  }
  assert.ok(total <= FROZEN_UNTAGGED,
    `${total} untagged, frozen at ${FROZEN_UNTAGGED}`);
});
