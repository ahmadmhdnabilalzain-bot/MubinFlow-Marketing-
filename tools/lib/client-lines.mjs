// The two voices of a refusal (the plain line a client may read, kept
// apart from the precise reason). The lines live in the gated store
// org/client-arabic/ (group `refusal`, keys `<table>.<id>`; LEDGER 4me);
// `split` pairs one with its internal reason. A group whose Arabic has
// no passing record shows its English in the Arabic place.
import { readFileSync } from 'node:fs';

const DIR = '../../org/client-arabic/';
const read = (f) => JSON.parse(readFileSync(new URL(DIR + f,
  import.meta.url), 'utf8'));
const join = (v) => (Array.isArray(v) ? v.join('') : v);

/** Every line of the group `refusal`, with both languages as filed
 * (the Arabic as written, whether or not the gate has passed it). */
export function filedLines() {
  const [ar, en] = [read('ar.json').refusal, read('en.json').refusal];
  return Object.keys(en).map((k) => ({ id: k, en: join(en[k]),
    ar: join(ar[k]) }));
}

const served = () => read('gated.json').gated.includes('refusal');

/** The lines of a table ('send', 'signoff', 'council'), by id. */
export function clientTable(name) {
  const shown = served();
  return Object.fromEntries(filedLines()
    .filter((l) => l.id.startsWith(`${name}.`))
    .map((l) => [l.id.slice(name.length + 1),
      { en: l.en, ar: shown ? l.ar : l.en }]));
}

/** One refusal in two voices: { id, internal, client: { en, ar } }. */
export function split(table, id, internal) {
  const client = clientTable(table)[id];
  if (!client) throw new Error(`no client line for ${table}.${id}`);
  return { id, internal, client };
}

/** The internal reasons only, as the flow tools print them. */
export const internalOf = (list) => list.map((p) => p.internal);
