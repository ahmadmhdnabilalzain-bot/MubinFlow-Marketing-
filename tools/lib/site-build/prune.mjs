// A delivered site holds only the pictures it names: every other file
// copied for the build is taken out again, and the build says which.
import fs from 'node:fs';
import path from 'node:path';
import { listFiles } from '../seo-geo-site.mjs';

// the files that can name another: a picture's own bytes never do
const TEXT = new RegExp([
  '\\.(html?|css|m?js|json|txt|xml|svg|webmanifest|php)$',
  '(^|/)[^./]+$'].join('|'), 'i');

const literal = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Whether `text` names the file, as written or as an address writes it. */
const names = (text, file) => [...new Set([path.basename(file),
  encodeURI(path.basename(file))])].some((n) => new RegExp(
  `(?<![\\w-])${literal(n)}(?![\\w-])`).test(text));

/** Removes from `dir`/assets what nothing names, following what the kept
 * files name in turn; returns the paths left out. */
export function pruneUnused(dir) {
  if (!fs.existsSync(path.join(dir, 'assets'))) return [];
  const all = listFiles(dir);
  let left = all.filter((f) => f.startsWith('assets/'));
  const read = (f) => (TEXT.test(f)
    ? fs.readFileSync(path.join(dir, f), 'utf8') : '');
  let found = all.filter((f) => !f.startsWith('assets/'));
  while (found.length) {
    const text = found.map(read).join('\n');
    found = left.filter((f) => names(text, f));
    left = left.filter((f) => !found.includes(f));
  }
  for (const f of left) fs.rmSync(path.join(dir, f));
  return left;
}

/** Prunes and says what was left out. */
export function leaveOut(dir) {
  const out = pruneUnused(dir);
  if (out.length) {
    console.log(`website-build: ${out.length} unused file(s) left out: `
      + out.join(', '));
  }
  return out;
}
