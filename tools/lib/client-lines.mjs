// The two voices of a refusal (the plain line a client may read, kept
// apart from the precise reason). The lines live in
// org/client-lines.json; `split` pairs one with its internal reason.
import { readFileSync } from 'node:fs';

const FILE = new URL('../../org/client-lines.json', import.meta.url);
const LINES = JSON.parse(readFileSync(FILE, 'utf8'));

/** The lines of a table ('send', 'signoff', 'council'). */
export const clientTable = (name) => LINES[name];

/** One refusal in two voices: { id, internal, client: { en, ar } }. */
export function split(table, id, internal) {
  const client = LINES[table]?.[id];
  if (!client) throw new Error(`no client line for ${table}.${id}`);
  return { id, internal, client };
}

/** The internal reasons only, as the flow tools print them. */
export const internalOf = (list) => list.map((p) => p.internal);
