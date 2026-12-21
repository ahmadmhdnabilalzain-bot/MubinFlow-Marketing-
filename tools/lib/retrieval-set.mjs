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

const INDEX = new Map();
/** The BM25 index of the corpus, with or without the free labels. */
export function indexOf(docs, { label }) {
  const key = `${docs.length}|${label}`;
  if (!INDEX.has(key)) {
    INDEX.set(key, new Bm25(label ? docs : docs.map((d) => ({ ...d,
      label: undefined }))));
  }
  return INDEX.get(key);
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
 * split two to one by their id: "train" may be read to write the
 * synonym list, "held" never is; it is only scored. Others: "exact". */
export function splitOf(q) {
  if (q.type === 'exact') return 'exact';
  return parseInt(createHash('sha1').update(q.id).digest('hex')
    .slice(0, 4), 16) % 3 === 0 ? 'held' : 'train';
}

const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length
  : 0);

/** The three figures of one question over its ranked section ids. */
export function figures(expect, ranked) {
  const at = (k) => mean(expect.map((e) => (ranked.slice(0, k)
    .includes(e) ? 1 : 0)));
  const first = ranked.findIndex((id) => expect.includes(id));
  return { r3: at(3), r10: at(10), rr: first < 0 ? 0 : 1 / (first + 1) };
}

const sum = (rows) => ({ n: rows.length, r3: mean(rows.map((r) => r.r3)),
  r10: mean(rows.map((r) => r.r10)), mrr: mean(rows.map((r) => r.rr)) });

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
    byType: by('type'), bySplit: Object.fromEntries(['train', 'held']
      .map((k) => [`hard ${k}`, sum(rows2.filter((r) => r.split === k))])),
    rows };
}

const pct = (x) => (100 * x).toFixed(1).padStart(5);

/** The score as text, one line a group. */
export function report(s, title) {
  const line = (k, v) => `${k.padEnd(18)} n=${String(v.n).padStart(3)}  `
    + `R@3 ${pct(v.r3)}  R@10 ${pct(v.r10)}  MRR ${v.mrr.toFixed(3)}`;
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
