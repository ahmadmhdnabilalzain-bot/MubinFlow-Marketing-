// A delivered site holds only the pictures it names: every other file
// copied for the build is taken out again, and the build says which.
// A name is read in every spelling a page may give it, and a playlist,
// a base or a numbered pattern keeps all it stands for.
import fs from 'node:fs';
import path from 'node:path';
import { checkSeoGeoDir } from '../seo-geo-gates.mjs';
import { listFiles } from '../seo-geo-site.mjs';

// the files that can name another: a picture's own bytes never do
const TEXT = new RegExp([
  '\\.(html?|css|m?js|json|txt|xml|svg|webmanifest|php|m3u8?|mpd|vtt)$',
  '(^|/)[^./]+$'].join('|'), 'i');
const PLAYLIST = /\.(m3u8|mpd)$/i;
// where a number is filled in as the page runs
const SLOT = /%0?\d*d|\$\{[^}]*\}|\$Number[^$]*\$|\{(?:i|n|index|frame)\}/g;

const ENTITY = { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>' };
const point = (n) => (n <= 0x10ffff ? String.fromCodePoint(n) : '');
const percent = (run) => {
  try { return decodeURIComponent(run); } catch { return run; }
};

/** A text with its escapes written out: script, CSS, HTML, address. */
export const decoded = (text) => text
  .replace(/\\u([0-9a-f]{4})/gi, (m, h) => point(parseInt(h, 16)))
  .replace(/\\([0-9a-f]{1,6}) ?/gi, (m, h) => point(parseInt(h, 16)))
  .replace(/\\([^\n0-9a-f])/gi, '$1')
  .replace(/&#(x?)([0-9a-f]+);/gi, (m, x, n) => point(parseInt(n,
    x ? 16 : 10)))
  .replace(/&(amp|quot|apos|lt|gt);/g, (m, n) => ENTITY[n])
  .replace(/(?:%[0-9a-f]{2})+/gi, percent);

const literal = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const whole = (name) => new RegExp(`(?<![\\w-])${literal(name)}(?![\\w-])`);

/** The names with a number left open: "turn-%03d.jpg". */
const patterns = (text) => [...text.matchAll(/[^\s"'`(),=<>/]*/g)]
  .map((m) => m[0]).filter((w) => w.search(SLOT) >= 0
    && /\.[a-z0-9]{2,5}$/i.test(w))
  .map((w) => w.split(SLOT).map(literal))
  .filter((parts) => parts.join('').length > 6)
  .map((parts) => new RegExp(`^${parts.join('\\d+')}$`));

/** Whether the text names the folder itself: what follows it is filled
 * in later, or nothing is. */
const namesFolder = (text, folder) => new RegExp(`(?<![\\w-])${
  literal(folder)}/?(?=["'\`\\s)$%{<]|$)`).test(text);

/** The files of `left` that `text` names. */
function named(text, left) {
  const open = patterns(text);
  return left.filter((f) => {
    const name = path.basename(f);
    const inner = f.split('/').slice(1, -1);
    return whole(name).test(text) || open.some((p) => p.test(name))
      || inner.some((part) => namesFolder(text, part));
  });
}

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
    const raw = found.map(read).join('\n');
    const text = `${raw}\n${decoded(raw)}`;
    // a playlist names its parts from its own folder: all of it stays
    const beside = found.filter((f) => PLAYLIST.test(f))
      .map((f) => `${path.dirname(f)}/`).filter((d) => d !== 'assets/');
    found = [...new Set([...named(text, left), ...left.filter((f) => beside
      .some((d) => f.startsWith(d)))])];
    left = left.filter((f) => !found.includes(f));
  }
  for (const f of left) fs.rmSync(path.join(dir, f));
  return left;
}

const broken = (dir) => checkSeoGeoDir(dir, { level: 'page' }).problems
  .filter((p) => p.gate === 'broken-links')
  .map((p) => `${p.where}: ${p.message}`);

/** Prunes, says what was left out, and reads the links again:
 * { leftOut, faults }. */
export function leaveOut(dir) {
  const before = new Set(broken(dir));
  const leftOut = pruneUnused(dir);
  if (!leftOut.length) return { leftOut, faults: [] };
  console.log(`website-build: ${leftOut.length} unused file(s) left out: `
    + leftOut.join(', '));
  return { leftOut, faults: broken(dir).filter((f) => !before.has(f))
    .map((f) => `after unused files were left out: ${f}`) };
}
