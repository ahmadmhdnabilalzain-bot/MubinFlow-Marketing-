// Ranked search over the sections of the knowledge packs: one
// implementation for the generator (tools/build-agents.mjs writes the
// index) and for the runner (packages/runner reads it), so the two
// cannot disagree. No paid call, no embedding: a light stemmer, a
// short synonyms list and BM25 over heading, tags, path and text.
import { createHash } from 'node:crypto';
import { SYNONYMS } from './knowledge-synonyms.mjs';

const STOP = new Set(('a an and are as at be by for from has have how in is '
  + 'it its of on or that the this to was were what when where which who '
  + 'will with within your you do does not no can may must should than '
  + 'then them they their there these those into out up per via if so '
  + 'one many much any all each more most only also about over under '
  + 'between after before').split(' '));

/** A word cut to its stem: plurals, -ing, -ed, -ly, -ion, -ness and
 * a few more, never to fewer than three letters. */
export function stem(word) {
  let w = word.toLowerCase();
  if (w.length <= 3) return w;
  const cut = (suffix, min, to = '') => {
    if (w.endsWith(suffix) && w.length - suffix.length >= min) {
      w = w.slice(0, -suffix.length) + to;
      return true;
    }
    return false;
  };
  if (!(cut('ies', 3, 'y') || cut('sses', 2, 'ss') || cut('ness', 3)
    || cut('ations', 3, 'ate') || cut('ation', 3, 'ate') || cut('ings', 3)
    || cut('ing', 3) || cut('edly', 3) || cut('ed', 3) || cut('ly', 4)
    || cut('ions', 3) || cut('ion', 4) || cut('es', 4) || cut('s', 3))) {
    return w;
  }
  if (/(.)\1$/.test(w) && !/(ss|ll)$/.test(w)) w = w.slice(0, -1);
  if (w.endsWith('e') && w.length > 4) w = w.slice(0, -1);
  return w;
}

/** The words of a text, lower case, letters and digits, no stops. */
export function words(text) {
  return (text.toLowerCase().match(/[\p{L}\p{N}][\p{L}\p{N}'-]*/gu) ?? [])
    .map((w) => w.replace(/^['-]+|['-]+$/g, '')).filter((w) => w.length > 1
      && !STOP.has(w));
}

/** The stems of a text. */
export const terms = (text) => words(text).map(stem);

const SYN = new Map();
for (const group of SYNONYMS) {
  const stems = [...new Set(group.flatMap((g) => terms(g)))];
  for (const s of stems) SYN.set(s, [...(SYN.get(s) ?? []), ...stems]);
}

/** The synonyms (as stems) the map holds for the stem of a word. */
export const synonymsOf = (word) => SYN.get(stem(word)) ?? [];

/** The query's stems with their weight: its own words 1, the
 * synonyms of them 0.5. */
export function queryTerms(query) {
  const own = [...new Set(terms(query))];
  const out = new Map(own.map((t) => [t, 1]));
  for (const t of own) {
    for (const s of SYN.get(t) ?? []) if (!out.has(s)) out.set(s, 0.5);
  }
  return out;
}

/** Short content hash of a file's text, to see it has changed. */
export const hashOf = (text) => createHash('sha1').update(text)
  .digest('hex').slice(0, 10);

/** The hash as the pack index writes it: the leading letter keeps ten
 * digits from reading as a phone number. */
export const indexHash = (text) => `h${hashOf(text)}`;

const HEAD = /^(#{1,3}) +(.+?)\s*#*\s*$/;
const FENCE = /^\s*(```|~~~)/;

/** The headings (levels 1 to 3, outside code fences) of a text:
 * [{ line (1-based), level, heading }]. */
export function headingsOf(text) {
  const out = [];
  let fenced = false;
  text.split('\n').forEach((l, i) => {
    if (FENCE.test(l)) fenced = !fenced;
    const m = fenced ? null : HEAD.exec(l);
    if (m) out.push({ line: i + 1, level: m[1].length,
      heading: m[2].replace(/[*_`]/g, '').trim() });
  });
  return out;
}

/** The sections of a text, each from its heading to the line before
 * the next: text before the first heading is a section of its own. */
export function sectionsOf(text, headings = headingsOf(text)) {
  const rows = text.split('\n');
  const total = rows.at(-1) === '' ? rows.length - 1 : rows.length;
  const starts = headings.length === 0 || headings[0].line > 1
    ? [{ line: 1, level: 0, heading: '' }, ...headings] : headings;
  return starts.map((h, i) => ({ start: h.line, level: h.level,
    heading: h.heading,
    end: (starts[i + 1]?.line ?? total + 1) - 1 }))
    .filter((s) => s.end >= s.start);
}

/** The few words that stand for a file: the commonest of its
 * headings and text, in the file's own spelling. */
export function tagsOf(text, n = 8) {
  const count = new Map();
  for (const w of words(text.slice(0, 20_000))) {
    if (w.length < 4 || /^\d/.test(w)) continue;
    const s = stem(w);
    const c = count.get(s) ?? { n: 0, word: w };
    count.set(s, { n: c.n + 1, word: c.word });
  }
  return [...count.values()].sort((a, b) => b.n - a.n
    || (a.word < b.word ? -1 : 1)).slice(0, n).map((c) => c.word);
}

/** What the index keeps of one file. */
export function fileEntry(text) {
  const heads = headingsOf(text);
  return { hash: indexHash(text), tags: tagsOf(text),
    sections: heads.map((h) => [h.line, h.level, h.heading]) };
}

const K1 = 1.4;
const B = 0.7;
const WEIGHT = { heading: 3, tags: 2, path: 2, label: 1 };

/** BM25 over documents { id, heading, tags, path, text, label? }. A
 * document's free label (knowledge-meta.mjs) is scored with its text. */
export class Bm25 {
  constructor(docs) {
    this.docs = docs;
    this.tf = docs.map((d) => {
      const tf = new Map();
      const add = (list, w) => list.forEach((t) => tf.set(t,
        (tf.get(t) ?? 0) + w));
      add(terms(d.text), 1);
      add(terms(d.heading), WEIGHT.heading);
      add(terms(d.tags.join(' ')), WEIGHT.tags);
      add(terms(d.path.replace(/[/._-]/g, ' ')), WEIGHT.path);
      if (d.label) add(terms(d.label), WEIGHT.label);
      return tf;
    });
    this.len = this.tf.map((m) => [...m.values()].reduce((a, b) => a + b, 0));
    this.avg = this.len.reduce((a, b) => a + b, 0) / (docs.length || 1) || 1;
    this.df = new Map();
    for (const m of this.tf) {
      for (const t of m.keys()) this.df.set(t, (this.df.get(t) ?? 0) + 1);
    }
  }

  /** How telling a word is: its inverse document frequency. */
  idf(word) {
    const df = this.df.get(stem(word)) ?? 0;
    return Math.log(1 + (this.docs.length - df + 0.5) / (df + 0.5));
  }

  /** The best documents for a query: [{ doc, score }], best first.
   * `keep(doc)`, when given, limits the search to the documents it
   * passes (a metadata filter); the scores are those of the whole
   * index, so a filter never reorders what it leaves. */
  search(query, limit = 5, keep) {
    const q = queryTerms(query);
    const n = this.docs.length;
    const hits = [];
    this.tf.forEach((m, i) => {
      if (keep && !keep(this.docs[i])) return;
      let score = 0;
      for (const [t, w] of q) {
        const f = m.get(t);
        if (!f) continue;
        const df = this.df.get(t) ?? 0;
        const idf = Math.log(1 + (n - df + 0.5) / (df + 0.5));
        score += w * idf * (f * (K1 + 1))
          / (f + K1 * (1 - B + B * this.len[i] / this.avg));
      }
      if (score > 0) hits.push({ doc: this.docs[i], score });
    });
    return hits.sort((a, b) => b.score - a.score).slice(0, limit);
  }
}
