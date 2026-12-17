// LEDGER 4nz: every place that shows options keeps the whole set and the
// pick, and none can drop one. These checks fail when a listed site does
// not call its keeper or can remove an option, and when an export that
// looks like a choice is in neither list.
import fs from 'node:fs';
import path from 'node:path';

const ROOTS = ['packages/marketing/src/marketing/services', 'tools',
  'tools/lib', 'packages/social-templates/src', 'packages/brand-kit/src',
  'apps/web/src/server', 'apps/web/src/app/client'];
const LOOKS = new RegExp('(Shown|Pick|Chosen|Choos|Choice|Shortlist|Drop|'
  + 'Variant|Palette|Alternative|Option)', 'i');
const EXPORT = /^export\s+(?:async\s+)?(?:function|const)\s+(\w+)/gm;
/** What removes an element from a list or an entry from a record. */
const DROPS = new RegExp('\\.(?:splice|pop|shift|remove|clear)\\(|'
  + '\\bdelete\\s|\\.length\\s*=\\s*0');

/** A site's name in the list: its folder and file, joined. */
export const siteFile = (s) => `${s.dir}/${s.file}`;
/** A field that may be one line or several, as one line. */
export const oneLine = (v) => (Array.isArray(v) ? v.join(' ') : v);

/** The index of the bracket that closes the one at `open`. */
function closing(text, open) {
  const close = { '(': ')', '{': '}' }[text[open]];
  let depth = 0;
  for (let i = open; i < text.length; i++) {
    if (text[i] === text[open]) depth++;
    else if (text[i] === close && --depth === 0) return i;
  }
  return -1;
}

/** The body of an exported function, or null. The body opens at the
 * first brace outside the angle brackets of a return type. */
export function bodyOf(src, name) {
  const m = new RegExp(`export\\s+(?:async\\s+)?function\\s+${name}\\s*\\(`)
    .exec(src);
  if (!m) return null;
  const args = closing(src, m.index + m[0].length - 1);
  if (args < 0) return null;
  let angle = 0;
  for (let i = args + 1; i < src.length; i++) {
    if (src[i] === '<') angle++;
    else if (src[i] === '>' && src[i - 1] !== '=') angle--;
    else if (src[i] === '{' && angle <= 0) {
      const end = closing(src, i);
      return end < 0 ? null : src.slice(i, end + 1);
    }
  }
  return null;
}

/** Why one listed site does not keep, or can drop. */
export function siteProblems(site, src) {
  const at = `${siteFile(site)} ${site.export}`;
  if (src === null) return [`${at}: no such file`];
  const body = bodyOf(src, site.export);
  if (body === null) return [`${at}: no such exported function`];
  const out = [];
  if (!new RegExp(`\\b${site.keeps}\\(`).test(body)) {
    out.push(`${at}: does not call ${site.keeps}, so a shown option `
      + 'is not kept');
  }
  const bad = DROPS.exec(body);
  if (bad) out.push(`${at}: can drop an option (${bad[0].trim()})`);
  return out;
}

/** Problems of every listed site, read from `root`. */
export function listProblems(list, root) {
  return list.sites.flatMap((s) => {
    const f = path.join(root, siteFile(s));
    return siteProblems(s, fs.existsSync(f)
      ? fs.readFileSync(f, 'utf8') : null);
  });
}

/** Exports that look like a choice and are in neither list. */
export function scanProblems(list, root) {
  const known = new Set([...list.sites, ...(list.exempt ?? [])]
    .map((s) => `${siteFile(s)} ${s.export}`));
  const out = [];
  for (const dir of ROOTS) {
    const d = path.join(root, dir);
    if (!fs.existsSync(d)) continue;
    for (const f of fs.readdirSync(d)) {
      if (!/\.(ts|tsx|mjs)$/.test(f) || /\.test\./.test(f)) continue;
      const src = fs.readFileSync(path.join(d, f), 'utf8');
      for (const m of src.matchAll(EXPORT)) {
        if (LOOKS.test(m[1]) && !known.has(`${dir}/${f} ${m[1]}`)) {
          out.push(`${dir}/${f}: ${m[1]} looks like a choice and is not `
            + 'in org/option-sites.json (a site that shows options, or '
            + 'an exempt one with the reason)');
        }
      }
    }
  }
  return out;
}
