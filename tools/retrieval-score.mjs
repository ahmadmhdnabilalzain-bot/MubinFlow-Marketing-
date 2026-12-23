#!/usr/bin/env node
// Prints recall at 3 and 10 and the mean reciprocal rank of the
// knowledge search over evals/retrieval/questions.jsonl, overall and
// per service (W-RETRIEVAL).
//   node tools/retrieval-score.mjs [--filter] [--label] [--misses]
// --filter keeps only sections that pass the question's filters,
// --rerank puts the top 30 of filter + label in the reranker's order
// (needs the onnx runtime; says so, and scores BM25, when it is missing),
// --hybrid fuses BM25 with the meaning search (needs the embedding
// store: node tools/build-embeddings.mjs), then --rerank reranks that,
// --agentic runs the agent's whole search (ask + rewrites + meaning +
// rerank of 50) as the tool does,
// --only=exact,held,nheld,train,ntrain scores those groups only,
// --read (with --agentic) adds the PAID reading step, through the metered
// door (job INT-knowledge-search); prints its counts and time a search,
// --label scores the free context label with the text, --misses lists
// the questions whose section is not in the top 3.
import { agenticLists, hybridLists, loadCorpus, loadQuestions, report,
  rerankedLists,
  score, splitOf, unknownIds } from './lib/retrieval-set.mjs';
import { denseKit } from './lib/hybrid.mjs';
import { rerankHits } from './lib/rerank-client.mjs';

const args = new Set(process.argv.slice(2));
const docs = loadCorpus();
const only = process.argv.find((a) => a.startsWith('--only='))?.slice(7)
  .split(',');
const questions = loadQuestions().filter((q) => !only
  || only.includes(splitOf(q)));
const bad = unknownIds(questions, docs);
if (bad.length) {
  console.error(bad.join('\n'));
  process.exit(1);
}
const opts = { filter: args.has('--filter'), label: args.has('--label') };
let lists;
let note = '';
if (args.has('--agentic')) {
  const t0 = Date.now();
  const paid = args.has('--read') ? await import('./lib/read-scoring.mjs')
    : null;
  const r = await agenticLists(questions, docs, { kit: denseKit(process
    .cwd()), ...paid?.readerOptions() });
  lists = r.lists;
  if (paid) console.log(paid.readerSummary(r.ms));
  note = `, the agent's loop: ask + rewrites, meaning, rerank 50 (${(
    (Date.now() - t0) / questions.length).toFixed(0)} ms a query)${
    r.warnings.length ? ` WARNING ${r.warnings.join('; ')}` : ''}`;
  if (args.has('--tops')) {
    console.log(JSON.stringify(r.tops));
  }
} else if (args.has('--hybrid')) {
  const t0 = Date.now();
  const r = await hybridLists(questions, docs, { kit: denseKit(process
    .cwd()), rerank: args.has('--rerank') ? rerankHits : undefined });
  lists = r.lists;
  const ms = ((Date.now() - t0) / questions.length).toFixed(0);
  note = `, meaning on ${r.dense}, reranked ${r.reranked} of ${
    questions.length} (${ms} ms a query)${r.warnings.length ? ` WARNING ${
      r.warnings.join('; ')}` : ''}`;
} else if (args.has('--rerank')) {
  const t0 = Date.now();
  const r = await rerankedLists(questions, docs, rerankHits);
  lists = r.lists;
  const ms = ((Date.now() - t0) / questions.length).toFixed(0);
  note = `, reranked ${r.used} of ${questions.length} questions (${ms} ms `
    + `a query, model start included)${r.warnings.length ? ` WARNING ${
      r.warnings.join('; ')}` : ''}`;
}
const s = score(questions, docs, { ...opts, lists });
const name = ['plain BM25', opts.filter && '+ filter',
  opts.label && '+ label', args.has('--hybrid') && '+ meaning',
  args.has('--agentic') && '+ loop',
  args.has('--rerank') && '+ rerank'].filter(Boolean).join(' ');
console.log(report(s, `retrieval score: ${name}${note}`));
if (args.has('--misses')) {
  const by = new Map(questions.map((q) => [q.id, q]));
  for (const r of s.rows.filter((x) => x.r3 < 1 && (!args.has('--train')
    || x.split.endsWith('train')))) {
    if (args.has('--train')) console.log(`${r.id}: ${by.get(r.id).q}`);
    console.log(`miss ${r.id} (${r.service}) rank `
      + `${r.rr ? Math.round(1 / r.rr) : '>10'}`);
  }
}
