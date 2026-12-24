// Picking passages by meaning (w-meaning-search): the other phrasings
// of an ask, the one-line-per-item index, and the reader's choice. The
// model is given as `ask(system, prompt)`; no model is called here.
import { hybridCandidates } from './hybrid.mjs';
import { fuse } from './dense.mjs';

export const WIDE = 400;
export const PHRASE_SYSTEM = 'You rewrite a search question for a '
  + 'marketing agency knowledge base. Reply with a JSON array of 5 '
  + 'strings and nothing else: 3 English phrasings in the words an expert '
  + 'handbook would use, each different, then 2 Arabic phrasings.';
export const PICK_SYSTEM = 'You are given a question and a numbered index, '
  + 'one line per passage. Judge by meaning, not shared words. Reply with '
  + 'a JSON array of the numbers of the 5 passages that best answer the '
  + 'question, best first, and nothing else.';

/** The first JSON array in a reply; throws when there is none. */
export function arrayIn(text) {
  const m = /\[[\s\S]*\]/.exec(String(text));
  if (!m) {
    throw new Error(`no list in the reply: ${String(text).slice(0, 80)}`);
  }
  return JSON.parse(m[0]);
}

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

/** The reader's five from `hits`, best first; a number that is not in
 * the index is a fault, never dropped in silence. */
export async function pick(query, hits, ask, chars) {
  const reply = await ask(PICK_SYSTEM, `Question: ${query}\n\nIndex:\n${
    indexLines(hits.map((h) => h.doc), chars)}`);
  const chosen = arrayIn(reply);
  if (!chosen.length || chosen.some((n) => !hits[n - 1])) {
    throw new Error(`the reader chose outside the index: ${
      reply.slice(0, 80)}`);
  }
  const first = [...new Set(chosen)].map((n) => hits[n - 1]);
  return [...first, ...hits.filter((h) => !first.includes(h))];
}

/** The search by meaning: the ask said five other ways (English and
 * Arabic), words and meaning casting a wide net, and the reader's five
 * first. Throws when the reader cannot be had; the caller says so. */
export async function meaningFind(query, o, ask) {
  const list = arrayIn(await ask(PHRASE_SYSTEM, query));
  return pick(query, await wideNet(query, list, o), ask);
}

export const READER_MODEL = 'claude-sonnet-5-6';
