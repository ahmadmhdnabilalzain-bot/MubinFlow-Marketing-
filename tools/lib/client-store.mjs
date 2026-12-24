// One line of the gated client store (org/client-arabic/, LEDGER 4me)
// for the flow tools. A group is shown in Arabic only once its gate
// record passes (gated.json); until then the client reads the English
// in its place. Group files (groups/<group>.json hold `en` and `ar`) and
// the groups of ar.json and en.json are both read.
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// a path, not a URL object: inside the web app's server bundle a URL
// object is refused by the file system calls
const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)),
  '../../org/client-arabic');
const url = (f, dir) => path.join(dir ?? DIR, f);
const read = (f, dir) => JSON.parse(readFileSync(url(f, dir), 'utf8'));
const join = (v) => (Array.isArray(v) ? v.join('') : v);

function groupOf(g, dir) {
  const f = `groups/${g}.json`;
  if (existsSync(url(f, dir))) return read(f, dir);
  return { en: read('en.json', dir)[g], ar: read('ar.json', dir)[g] };
}

const fill = (raw, v) => raw.replace(/\{(\w+)\}/g, (m, n) => String(v[n] ?? m));

/** `group.key` in both languages, with `{name}` slots filled. Throws
 * when the line is not in the store. */
export function storeLine(id, vars = {}, dir) {
  const at = id.indexOf('.');
  const [g, k] = [id.slice(0, at), id.slice(at + 1)];
  const grp = groupOf(g, dir);
  const en = join(grp.en?.[k]);
  if (!en) throw new Error(`no client line ${id}`);
  const shown = groupShown(g, dir);
  const ar = join(grp.ar?.[k]);
  return { en: fill(en, vars), ar: shown && ar ? fill(ar, vars) : fill(en,
    vars) };
}

/** The same line with other slot values for the Arabic (a name, a
 * list): the English is never given an Arabic value. */
export function storeLineBoth(id, enVars, arVars, dir) {
  const e = storeLine(id, enVars, dir);
  const a = storeLine(id, arVars, dir);
  return { en: e.en, ar: a.ar === a.en ? e.en : a.ar };
}

/** Whether the group is shown in Arabic (it has a passing record). */
export const groupShown = (g, dir) => read('gated.json', dir).gated
  .includes(g);
