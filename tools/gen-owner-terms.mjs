#!/usr/bin/env node
// Writes the owner terms block of each pack's owner-terms.md from the one
// source, OWNER_TERMS in tools/lib/build-role.mjs (LEDGER 4tx). The block
// sits between two markers; the rest of each file is the pack's own.
// `--check` writes nothing and exits 1 when a block differs.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  ownerTermsBlock, TERMS_BEGIN, TERMS_END,
} from './lib/build-role.mjs';

export const TERMS_PACKS = ['social-media-manager', 'quality-reviewer',
  'sound-designer'];
const ROOT = fileURLToPath(new URL('../', import.meta.url));

/** The file text with its generated block made current. A file with no
 * markers has its "## The terms" section replaced. */
export function withBlock(text) {
  const block = ownerTermsBlock();
  const a = text.indexOf(TERMS_BEGIN);
  if (a >= 0) {
    const e = text.indexOf(TERMS_END, a);
    if (e < 0) throw new Error('owner-terms block has no end marker');
    return text.slice(0, a) + block + text.slice(e + TERMS_END.length);
  }
  const s = text.indexOf('## The terms');
  if (s < 0) throw new Error('owner-terms.md has no "## The terms"');
  const n = text.indexOf('\n## ', s + 5);
  return text.slice(0, s) + block + '\n' + (n < 0 ? '' : text.slice(n));
}

export function termsFile(id, root = ROOT) {
  return `${root}skills/${id}/owner-terms.md`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const check = process.argv.includes('--check');
  let bad = 0;
  for (const id of TERMS_PACKS) {
    const f = termsFile(id);
    const old = fs.readFileSync(f, 'utf8');
    const next = withBlock(old);
    if (next === old) continue;
    if (check) {
      bad += 1;
      console.error(`stale: skills/${id}/owner-terms.md`);
    } else fs.writeFileSync(f, next);
  }
  if (check && bad) process.exit(1);
  console.log(check ? 'owner terms current' : 'owner terms written');
}
