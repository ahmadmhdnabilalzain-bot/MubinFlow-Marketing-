// LEDGER 4me: the Arabic of a flow tool's client message, read from
// the gated store (org/client-arabic/groups/<group>.json). Until the
// group has a passing record (gated.json) the English stands in place.
import { readFileSync } from 'node:fs';

const DIR = new URL('../../org/client-arabic/', import.meta.url);
const read = (f) => JSON.parse(readFileSync(new URL(f, DIR), 'utf8'));
const join = (v) => (Array.isArray(v) ? v.join('') : v);

/** Whether the group's Arabic is shown. */
export const arabicShown = (group) => read('gated.json').gated
  .includes(group) || process.env.MARKETING_ARABIC_TEST_SHOW === '1';

/** `(key, english)` for one group: its Arabic once gated, else English. */
export function arabicIn(group) {
  const file = read(`groups/${group}.json`);
  return (key, english, vars = {}) => {
    if (!arabicShown(group)) return english;
    const ar = join(file.ar[key]);
    if (!ar) throw new Error(`no client line ${group}.${key}`);
    return ar.replace(/\{(\w+)\}/g, (m, n) => String(vars[n] ?? m));
  };
}
