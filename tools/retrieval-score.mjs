#!/usr/bin/env node
// Prints recall at 3 and 10 and the mean reciprocal rank of the
// knowledge search over evals/retrieval/questions.jsonl, overall and
// per service (W-RETRIEVAL).
//   node tools/retrieval-score.mjs [--filter] [--label] [--misses]
// --filter keeps only sections that pass the question's filters,
// --label scores the free context label with the text, --misses lists
// the questions whose section is not in the top 3.
import { loadCorpus, loadQuestions, report, score, unknownIds }
  from './lib/retrieval-set.mjs';

const args = new Set(process.argv.slice(2));
const docs = loadCorpus();
const questions = loadQuestions();
const bad = unknownIds(questions, docs);
if (bad.length) {
  console.error(bad.join('\n'));
  process.exit(1);
}
const opts = { filter: args.has('--filter'), label: args.has('--label') };
const s = score(questions, docs, opts);
const name = ['plain BM25', opts.filter && '+ filter',
  opts.label && '+ label'].filter(Boolean).join(' ');
console.log(report(s, `retrieval score: ${name}`));
if (args.has('--misses')) {
  for (const r of s.rows.filter((x) => x.r3 < 1)) {
    console.log(`miss ${r.id} (${r.service}) rank `
      + `${r.rr ? Math.round(1 / r.rr) : '>10'}`);
  }
}
