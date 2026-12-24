// Picking passages by meaning (w-meaning-search): the other phrasings
// of an ask, the one-line-per-item index, and the reader's choice. The
// model is given as `ask(system, prompt)`; no model is called here.
import { hybridCandidates } from './hybrid.mjs';
import { fuse } from './dense.mjs';

import { PHRASE_SYSTEM, arrayIn, pickSystem } from './reader-prompts.mjs';

export { PHRASE_SYSTEM, PICK_SYSTEM, READER_MODEL, arrayIn }
  from './reader-prompts.mjs';
export const WIDE = 400;

const gist = (d, n) => d.text.replace(/^#+.*\n/, '').replace(/\s+/g, ' ')
  .slice(0, n);
const last = (d) => d.headPath?.at(-1) ?? d.heading;

/** The index of candidates: a line per file, then one numbered line per
 * passage with its heading and first words. */
export function indexLines(docs, chars = 70) {
  const files = new Map();
  docs.forEach((d, i) => {
    const line = ` ${i + 1} ${last(d)}: ${gist(d, chars)}`;
    files.set(d.path, [...files.get(d.path) ?? [], line]);
  });
  return [...files].map(([path, lines]) => `${path}\n${lines.join('\n')}`)
    .join('\n');
}

/** The wide net: the ask and its phrasings, words and meaning, fused. */
export async function wideNet(query, phrasings, o) {
  const lists = [];
  for (const q of [query, ...phrasings]) {
    lists.push((await hybridCandidates(q, { ...o, k: WIDE / 2, n: WIDE / 2 }))
      .hits);
  }
  return fuse(lists).slice(0, WIDE);
}

/** The reader's `n` from `hits`, best first; a number that is not in
 * the index is a fault, never dropped in silence. */
export async function pick(query, hits, ask, chars, n = 5) {
  const reply = await ask(pickSystem(n), `Question: ${query}\n\nIndex:\n${
    indexLines(hits.map((h) => h.doc), chars)}`);
  const chosen = arrayIn(reply);
  if (!chosen.length || chosen.some((i) => !hits[i - 1])) {
    throw new Error(`the reader chose outside the index: ${
      reply.slice(0, 80)}`);
  }
  const first = [...new Set(chosen)].map((i) => hits[i - 1]);
  return [...first, ...hits.filter((h) => !first.includes(h))];
}

/** The search by meaning: the ask said five other ways (English and
 * Arabic), words and meaning casting a wide net, and the reader's picks
 * first. Throws when the reader cannot be had; the caller says so. */
export async function meaningFind(query, o, ask, n = 5) {
  const list = arrayIn(await ask(PHRASE_SYSTEM, query));
  return pick(query, await wideNet(query, list, o), ask, undefined, n);
}
