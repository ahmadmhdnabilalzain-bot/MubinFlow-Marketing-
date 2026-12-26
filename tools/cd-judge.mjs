process.env.MF_USAGE_SERVICE ??= 'website';
// The creative director's rubric on one piece (LEDGER 4oh): the hook,
// the story, the brand, the copy, the proof and the restraint, scored by
// the creative director's seat (Claude, org/runtime.json, metered
// through the usage gateway); the countable faults are counted by code.
// The verdict holds a critique per aspect, the score math with each
// deduction, and three creative-director notes. Exit code 3 below 80.
//   node --import tsx tools/cd-judge.mjs --kind post --job INT-x
//     --subject s --lang en --brief brief.json --out verdict.json
//     (--ours a.jpg [b.jpg ...] --piece piece.json | --capture dir)
//     [--runs 3]
// brief.json: { business, facts: [...], results: [...] }; the results
// are real and sourced, or empty (proof is then not applicable).
// piece.json: { headline, ctas: [...], copy: [...] }.
import 'tsx';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ensureReferences } from './lib/ensure-references.mjs';
import {
  judgeCd, pieceFromCapture, readBrief, readPiece,
} from './lib/cd-judge.mjs';
import { orderAsk } from './lib/order-context.mjs';
import { signedHeadlines } from './lib/signed-headlines.mjs';
import {
  captureFiles, checkedSeat, seatModel, stillFiles,
} from './lib/floor-run.mjs';

// what these calls make or judge, for the guides (4zn)
const ACTIONS = ['judge:page-layout'];

const FLAGS = ['--kind', '--job', '--subject', '--lang', '--brief',
  '--out', '--piece', '--capture', '--runs', '--order'];

export function parseArgs(argv) {
  const a = { ours: [] };
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    if (k === '--ours') {
      while (i + 1 < argv.length && !argv[i + 1].startsWith('--')) {
        a.ours.push(argv[++i]);
      }
    } else if (FLAGS.includes(k)) a[k.slice(2)] = argv[++i];
    else throw new Error(`unknown argument ${k}`);
  }
  for (const k of ['kind', 'job', 'subject', 'lang', 'brief', 'out']) {
    if (!a[k]) throw new Error(`--${k} is required`);
  }
  if (!['en', 'ar'].includes(a.lang)) throw new Error('--lang is en or ar');
  if (a.runs !== undefined && !(Number(a.runs) >= 1)) {
    throw new Error('--runs is a number from 1');
  }
  if (!a.capture && !(a.ours.length > 0 && a.piece)) {
    throw new Error('give --capture, or --ours pictures and --piece');
  }
  return a;
}

export async function main(argv) {
  const a = parseArgs(argv);
  await ensureReferences({ pack: ['creative-director'] });
  const c = await import('../packages/contract/src/index.ts');
  if (c.marketingCdAspectsOf(a.kind).length === 0) {
    throw new Error(`the rubric does not cover a ${a.kind}`);
  }
  const { withUsage } = await import('./lib/usage.mjs');
  const { claudeAsk: raw } = await import('./lib/claude-ask.mjs');
  const claudeAsk = orderAsk(raw, a.order);
  const { buildSystem } = await import('./media-review.mjs');
  const seat = seatModel();
  const { text: system } = buildSystem('creative-director');
  const cap = a.capture ? captureFiles(a.capture) : null;
  const piece = { ...(a.capture ? pieceFromCapture(JSON.parse(fs.readFileSync(
    path.join(a.capture, 'manifest.json'), 'utf8'))) : readPiece(a.piece)),
  signed: signedHeadlines(a.order) };
  const files = cap ? cap.files : stillFiles(a.ours).files;
  const ask = checkedSeat(async ({ task, files: f }) => {
    const r = await withUsage({ actions: ACTIONS,
      job: a.job, step: 'cd-judge',
      role: 'creative-director' }, () => claudeAsk({ channel: 'picture-judge',
        model: seat, system,
      task, files: f }));
    fs.appendFileSync(`${a.out}.answers.txt`,
      `--- ${r.model}, USD ${r.costUsd}\n${r.text}\n`);
    return { text: r.text, costUsd: r.costUsd, model: r.model };
  }, seat);
  const v = await judgeCd({ ask: (task, f) => ask({ task, files: f }),
    files, kind: a.kind, lang: a.lang, judge: seat, piece,
    brief: readBrief(a.brief), runs: Number(a.runs ?? 1) });
  const out = { job: a.job, subject: a.subject, ...v };
  fs.writeFileSync(a.out, JSON.stringify(out, null, 2) + '\n');
  console.log(`creative director ${a.kind} ${a.subject} (median of `
    + `${v.runs}): ${v.pass ? 'pass' : 'FAIL'}; total ${v.math.total} `
    + `(base ${v.math.base}); cost USD ${v.costUsd}`);
  for (const d of v.math.deductions) console.log(`  -${d.points}: ${d.why}`);
  for (const h of v.math.hardFails) console.log(`  hard fail: ${h}`);
  if (!v.pass) process.exitCode = 3;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
}
