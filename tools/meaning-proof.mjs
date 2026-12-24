#!/usr/bin/env node
// Proves that the search finds by meaning: the 20 questions of
// evals/retrieval/meaning.json, asked of the word search alone (the old
// fallback) and of the whole search, the right section in the first
// five. Exits 1 when a stage did not run or the gain is not reached.
//   node tools/meaning-proof.mjs [--write]
import fs from 'node:fs';
import { denseKit } from './lib/hybrid.mjs';
import { meaningSet } from './lib/meaning-set.mjs';
import { agenticLists, loadCorpus, score } from './lib/retrieval-set.mjs';

export const GAIN = 3;
const OUT = 'docs/verification/meaning-search.md';

async function found(questions, docs, kit) {
  const r = await agenticLists(questions, docs, { kit });
  const rows = score(questions, docs, { lists: r.lists }).rows;
  return { ok: new Map(rows.map((x) => [x.id, x.r5 > 0])),
    warnings: r.warnings };
}

/** The word search alone, as a machine without the pieces ran it. */
async function plainOnly(questions, docs) {
  const { RERANK } = process.env;
  const { warn } = console;
  process.env.RERANK = 'off';
  console.warn = () => {};
  try {
    return await found(questions, docs, { why: 'not installed' });
  } finally {
    console.warn = warn;
    if (RERANK === undefined) delete process.env.RERANK;
    else process.env.RERANK = RERANK;
  }
}

const CAUSE = ['## Why it ran on words only', '',
  'The pieces are Python ones (tools/rerank-requirements.txt) with models',
  'pinned by revision and SHA-256 (tools/model_pins.py) and an index built',
  'by tools/build-embeddings.mjs. Only the production image did any of',
  'it: no setup step here or in GitHub. The search then warned and went',
  'on with words, by design, and nothing read the warning.', '',
  '## What runs where', '',
  '- a machine: `pnpm install` (or `npm run search:setup`); the first',
  '  index build takes about half an hour and runs in the background',
  '- GitHub: the `search` job of check.yml sets up and runs this proof',
  '- hosting: packages/host-prod/deploy/Dockerfile, as before',
  '- a real making or reviewing step stops with the reason when a stage',
  '  cannot run (after one retry); other steps record it on the run, and',
  '  the pool proof lists those runs', ''];

const count = (m) => [...m.ok.values()].filter(Boolean).length;
const mark = (ok) => (ok ? 'found' : 'missed');

function report(questions, plain, full) {
  const rows = questions.flatMap((q) => [
    `- ${q.id} (${q.service}): words ${mark(plain.ok.get(q.id))}, `
      + `whole ${mark(full.ok.get(q.id))}`, `  "${q.q}"`,
    ...[...new Set(q.want.map((w) => w.file))].map((f) => `  answer: ${f}`)]);
  return ['# The search finds by meaning: proof', '',
    'Made by `node tools/meaning-proof.mjs --write`. The answer counts',
    'when a right section is among the first five.', '',
    `- word search alone (the old fallback): ${count(plain)} of `
      + `${questions.length}`,
    `- whole search (words, two meaning models, reranker): ${count(full)} `
      + `of ${questions.length}`, '', ...CAUSE,
    '## The questions', '', ...rows, '', '## Still weak', '',
    'The answer key was written before any meaning result was seen and',
    'was not widened afterwards, so it is narrow: a right passage not in',
    'it counts as a miss. A miss here is a search still to improve.', '']
    .join('\n');
}

const docs = loadCorpus();
const questions = meaningSet(docs);
const full = await found(questions, docs, denseKit(process.cwd()));
const plain = await plainOnly(questions, docs);
const text = report(questions, plain, full);
console.log(text);
if (process.argv.includes('--write')) fs.writeFileSync(OUT, text);
if (full.warnings.length) {
  console.error(`a stage did not run in full: ${full.warnings.join('; ')}`);
  process.exitCode = 1;
} else if (count(full) < count(plain) + GAIN) {
  console.error(`the whole search does not gain ${GAIN} on the words`);
  process.exitCode = 1;
}
process.exit(process.exitCode ?? 0);
