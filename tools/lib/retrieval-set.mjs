// The retrieval score (W-RETRIEVAL): how often the section a task
// needs comes back from the knowledge search, over the questions of
// evals/retrieval/questions.jsonl. Recall at 3 and at 10 and the mean
// reciprocal rank (of the first right section in the top 10), overall,
// per service and per kind of question.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { Bm25 } from './knowledge-search.mjs';
import { filterOf, passes } from './knowledge-meta.mjs';
import { loadCorpus } from './retrieval-corpus.mjs';
import { hybridCandidates } from './hybrid.mjs';
import { agenticSearch } from './search-loop.mjs';

const REPO = path.join(path.dirname(fileURLToPath(import.meta.url)),
  '..', '..');
export const QUESTIONS = 'evals/retrieval/questions.json';

/** The short reference of a section id in the question file: the first
 * twelve hex digits of its SHA-1, so no line passes 80 characters. */
export const refOf = (id) => createHash('sha1').update(id).digest('hex')
  .slice(0, 12);

/** The questions: [{ id, service, type, step, q, expect: [ids],
 * filters }]. The file holds each question's words in short pieces and
 * its sections as references; both are put back here. A reference that
 * names no section stays as "?<ref>" and is reported by unknownIds. */
export function loadQuestions(root = REPO, file = QUESTIONS,
  docs = loadCorpus(root)) {
  const by = new Map(docs.map((d) => [refOf(d.id), d.id]));
  return JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'))
    .map((q) => ({ ...q, q: [].concat(q.q).join(' '),
      filters: q.filters ?? {},
      expect: q.expect.map((r) => by.get(r) ?? `?${r}`) }));
}

/** The questions whose expected ids are not in the corpus. */
export function unknownIds(questions, docs) {
  const ids = new Set(docs.map((d) => d.id));
  return questions.flatMap((q) => q.expect.filter((e) => !ids.has(e))
    .map((e) => `${q.id}: no such section ${e}`));
}

const INDEX = new WeakMap();
/** The BM25 index of the corpus, with or without the free labels: one
 * for each array of documents, never one shared by their count. */
export function indexOf(docs, { label }) {
  const by = INDEX.get(docs) ?? new Map();
  INDEX.set(docs, by);
  if (!by.has(!!label)) {
    by.set(!!label, new Bm25(label ? docs : docs.map((d) => ({ ...d,
      label: undefined }))));
  }
  return by.get(!!label);
}

/** The filter an order step gives for a question: its service, the
 * segments of the step's kind, its channel and asset kind. */
export const filterFor = (q) => filterOf({ service: q.service,
  kind: q.step, channel: q.filters?.channel, asset: q.filters?.kind });

/** The sections a question gets back: [{ doc, score }]. Options:
 * `label` scores the free label, `filter` keeps only the sections
 * that pass the question's filters, `limit` is how many to return. */
export function retrieve(q, docs, o = {}) {
  const bm = indexOf(docs, { label: !!o.label });
  const keep = o.filter ? (d) => passes(d.meta, filterFor(q)) : undefined;
  return bm.search(q.q, o.limit ?? 10, keep);
}

/** The hard questions (paraphrase, or none of the section's words) are
 * held out and only scored, never tuned on. Set 1 (ids lg- to wb-) holds
 * out a third by id hash; set 2 (ids nl- to nw-, the asks an agent sends
 * at an order step) holds out 40%. Returns "exact", "train", "held",
 * "ntrain" or "nheld". */
export function splitOf(q) {
  if (q.type === 'exact') return 'exact';
  const h = parseInt(createHash('sha1').update(q.id).digest('hex')
    .slice(0, 4), 16);
  if (/^n[a-z]-/.test(q.id)) return h % 5 < 2 ? 'nheld' : 'ntrain';
  return h % 3 === 0 ? 'held' : 'train';
}

export const SPLITS = { train: 'hard train (set 1)',
  held: 'hard held-out (set 1)', ntrain: 'hard train (set 2)',
  nheld: 'hard HELD-OUT (set 2)' };

const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length
  : 0);

/** The three figures of one question over its ranked section ids. */
export function figures(expect, ranked) {
  const at = (k) => mean(expect.map((e) => (ranked.slice(0, k)
    .includes(e) ? 1 : 0)));
  const first = ranked.findIndex((id) => expect.includes(id));
  return { r3: at(3), r5: at(5), r10: at(10),
    rr: first < 0 ? 0 : 1 / (first + 1) };
}

const sum = (rows) => ({ n: rows.length, r3: mean(rows.map((r) => r.r3)),
  r5: mean(rows.map((r) => r.r5)), r10: mean(rows.map((r) => r.r10)),
  mrr: mean(rows.map((r) => r.rr)) });

/** Scores all questions: { overall, byService, byType, rows }. `o.lists`
 * (id -> ranked section docs) scores lists made elsewhere, such as the
 * reranked ones. */
export function score(questions, docs, o = {}) {
  const rows = questions.map((q) => {
    const ranked = (o.lists?.get(q.id) ?? retrieve(q, docs, o)
      .map((h) => h.doc)).map((d) => d.id);
    return { id: q.id, service: q.service, type: q.type, ranked,
      split: splitOf(q),
      ...figures(q.expect, ranked) };
  });
  const by = (key) => Object.fromEntries([...new Set(rows.map((r) => r[key]))]
    .sort().map((k) => [k, sum(rows.filter((r) => r[key] === k))]));
  const rows2 = rows;
  return { overall: sum(rows), byService: by('service'),
    byType: by('type'), bySplit: Object.fromEntries(Object.keys(SPLITS)
      .map((k) => [SPLITS[k], sum(rows2.filter((r) => r.split === k))])),
    rows };
}

const pct = (x) => (100 * x).toFixed(1).padStart(5);

/** The score as text, one line a group. */
export function report(s, title) {
  const line = (k, v) => `${k.padEnd(18)} n=${String(v.n).padStart(3)}  `
    + `R@3 ${pct(v.r3)}  R@5 ${pct(v.r5)}  R@10 ${pct(v.r10)}  `
    + `MRR ${v.mrr.toFixed(3)}`;
  return [title, line('overall', s.overall),
    ...Object.entries(s.byService).map(([k, v]) => line(k, v)),
    ...Object.entries(s.byType).map(([k, v]) => line(`type ${k}`, v)),
    ...Object.entries(s.bySplit).map(([k, v]) => line(k, v)),
  ].join('\n');
}

export { loadCorpus };

/** The reranked list of every question: the top 30 of filtered, labelled
 * BM25 put in the reranker's order. { lists, used, warnings }. */
export async function rerankedLists(questions, docs, rerank) {
  const lists = new Map();
  let used = 0;
  const warnings = new Set();
  const cache = new Map();
  for (const q of questions) {
    const top = retrieve(q, docs, { filter: true, label: true, limit: 30 });
    const r = await rerank(q.q, top, { cache });
    if (r.rerank.used) used += 1; else warnings.add(r.rerank.warning);
    lists.set(q.id, r.hits.map((h) => h.doc));
  }
  return { lists, used, warnings: [...warnings] };
}

/** The hybrid list of every question: words and meaning fused, and,
 * with `rerank`, reranked. Returns { lists, dense, reranked, warnings }
 * and counts the questions each stage was used for. */
export async function hybridLists(questions, docs, { rerank, kit }) {
  const lists = new Map();
  const bm = indexOf(docs, { label: true });
  const cache = new Map();
  const out = { lists, dense: 0, reranked: 0, warnings: new Set() };
  for (const q of questions) {
    const keep = (d) => passes(d.meta, filterFor(q));
    const h = await hybridCandidates(q.q, { docs, bm, keep, kit, cache });
    if (h.dense.used) out.dense += 1; else out.warnings.add(h.dense.warning);
    let hits = h.hits;
    if (rerank) {
      const r = await rerank(q.q, hits, { cache });
      if (r.rerank.used) out.reranked += 1;
      else out.warnings.add(r.rerank.warning);
      hits = r.hits;
    }
    lists.set(q.id, hits.map((x) => x.doc));
  }
  out.warnings = [...out.warnings];
  return out;
}

/** What an order step knows of itself, as the loop's rewrites use it:
 * its service, step kind, channel and asset kind (never the answer). */
export const ctxFor = (q) => ({ service: q.service, step: q.step,
  channel: q.filters?.channel, asset: q.filters?.kind });

/** The list every question gets from the agent's search loop. Returns
 * { lists, weak, tops, ... }: `tops` is the best rerank score of each
 * question and its first hit's rightness, to place the weak line. */
export async function agenticLists(questions, docs, { kit, rerank = true,
  reranker, reader, around = (f) => f() } = {}) {
  const lists = new Map();
  const tops = [];
  const bm = indexOf(docs, { label: true });
  const cache = new Map();
  const warnings = new Set();
  const ms = [];
  for (const q of questions) {
    const keep = (d) => passes(d.meta, filterFor(q));
    const t0 = Date.now();
    const r = await around(() => agenticSearch(q.q, { docs, bm, keep, kit,
      cache, reranker, ctx: ctxFor(q), reader: reader?.(q) }));
    ms.push(Date.now() - t0);
    if (!r.rerank.used) warnings.add(r.rerank.warning);
    if (!r.dense.used) warnings.add(r.dense.warning);
    lists.set(q.id, r.hits.map((h) => h.doc));
    tops.push({ id: q.id, top: r.top, right: q.expect.includes(
      r.hits[0]?.doc.id) });
  }
  return { lists, tops, ms, warnings: [...warnings] };
}
