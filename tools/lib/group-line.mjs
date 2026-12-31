// LEDGER 4me: a reader of one group file of the client Arabic store for
// the flow tools. A group is shown in Arabic only once its gate record
// passes (gated.json); until then the client reads the English.
import { readFileSync } from 'node:fs';

const DIR = '../../org/client-arabic/';
const read = (f) => JSON.parse(readFileSync(new URL(DIR + f,
  import.meta.url), 'utf8'));
const join = (v) => (Array.isArray(v) ? v.join('') : v);
const fill = (s, v) => s.replace(/\{(\w+)\}/g,
  (m, n) => String(v[n] ?? m));

/** The lines of a group held in English (LEDGER 4wa). */
const heldOf = (group) => read('held.json').lines[group] ?? {};

/** The lines of a group in both languages; Arabic only if gated. A held
 * line is English in both. */
export function groupLine(group, key, vars = {}) {
  const held = heldOf(group)[key];
  if (held !== undefined) {
    return { en: fill(join(held), vars), ar: fill(join(held), vars) };
  }
  const g = read(`groups/${group}.json`);
  const en = g.en[key];
  if (en === undefined) throw new Error(`no client line ${group}.${key}`);
  const shown = read('gated.json').gated.includes(group);
  return { en: fill(join(en), vars),
    ar: shown ? fill(join(g.ar[key]), vars) : fill(join(en), vars) };
}

/** `key_1`, `key_2`, ... of a group, in order. */
export function groupList(group, key, vars) {
  const g = read(`groups/${group}.json`);
  const ids = Object.keys({ ...g.en, ...heldOf(group) })
    .filter((k) => k.startsWith(`${key}_`));
  return ids.map((k) => groupLine(group, k, vars));
}
