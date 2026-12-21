// The retrieval score (W-RETRIEVAL): how often the section a task
// needs comes back from the knowledge search, over the questions of
// evals/retrieval/questions.jsonl. Recall at 3 and at 10 and the mean
// reciprocal rank (of the first right section in the top 10), overall,
// per service and per kind of question.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Bm25 } from './knowledge-search.mjs';
import { filterOf, passes } from './knowledge-meta.mjs';
import { loadCorpus } from './retrieval-corpus.mjs';

const REPO = path.join(path.dirname(fileURLToPath(import.meta.url)),
  '..', '..');
export const QUESTIONS = 'evals/retrieval/questions.jsonl';

/** The questions: [{ id, service, type, q, expect: [ids], filters }]. */
export function loadQuestions(root = REPO, file = QUESTIONS) {
  return fs.readFileSync(path.join(root, file), 'utf8').split('\n')
    .filter((l) => l.trim() !== '').map((l) => JSON.parse(l));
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

/** Scores all questions: { overall, byService, byType, rows }. */
export function score(questions, docs, o = {}) {
  const rows = questions.map((q) => {
    const ranked = (o.rank?.(q, docs) ?? retrieve(q, docs, o)
      .map((h) => h.doc)).map((d) => d.id);
    return { id: q.id, service: q.service, type: q.type, ranked,
      ...figures(q.expect, ranked) };
  });
  const by = (key) => Object.fromEntries([...new Set(rows.map((r) => r[key]))]
    .sort().map((k) => [k, sum(rows.filter((r) => r[key] === k))]));
  return { overall: sum(rows), byService: by('service'),
    byType: by('type'), rows };
}

const pct = (x) => (100 * x).toFixed(1).padStart(5);

/** The score as text, one line a group. */
export function report(s, title) {
  const line = (k, v) => `${k.padEnd(18)} n=${String(v.n).padStart(3)}  `
    + `R@3 ${pct(v.r3)}  R@10 ${pct(v.r10)}  MRR ${v.mrr.toFixed(3)}`;
  return [title, line('overall', s.overall),
    ...Object.entries(s.byService).map(([k, v]) => line(k, v)),
    ...Object.entries(s.byType).map(([k, v]) => line(`type ${k}`, v)),
  ].join('\n');
}

export { loadCorpus };
