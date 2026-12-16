// Runs a website order's picture steps in order (LEDGER 4kp, 4kq, 4ku):
// no set before a chosen concept picture, no motion before an approved
// set, no approval by anyone but the creative director, five distinct
// concepts. It records each step and refuses one out of sequence.
//   node tools/visual-flow.mjs init <order.json> [--client n]
//     [--signed a,b]
//   node tools/visual-flow.mjs step <order.json> <record.json>
//     [--doc <document.json>]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadLifecycle } from './lib/split.mjs';
import {
  PICTURE_STEPS, approvalProblems, chosenProblems, conceptProblems,
  doneProblems, startProblems,
} from './lib/step-loop.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const write = (p, v) => fs.writeFileSync(p, JSON.stringify(v, null, 2) + '\n');

/** Every reason a record is refused for this order; [] when it stands. */
export function refusals(order, rec, doc, needs) {
  const out = [...startProblems(rec.artifact, order.signed, needs),
    ...approvalProblems(rec)];
  if (rec.kind !== 'sign-off') return out;
  out.push(...doneProblems(rec));
  if (rec.artifact === 'website-concept-pictures') {
    out.push(...conceptProblems(doc?.body?.concepts),
      ...chosenProblems(doc?.body));
  }
  return out;
}

function needsOf(step) {
  const org = read(path.join(root, 'org', 'org.json'));
  const life = loadLifecycle(root, org).data.artifacts[step];
  if (!life) throw new Error(`${step} is not in the lifecycle`);
  return life.needs.map((n) => n.artifact);
}

function init(file, opts) {
  write(file, { client: opts.client ?? 'fictional', signed:
    (opts.signed ?? '').split(',').filter(Boolean), records: [] });
  console.log(`order opened: ${file}`);
}

function step(file, recFile, opts) {
  const order = read(file);
  const rec = read(recFile);
  if (!PICTURE_STEPS.includes(rec.artifact)) {
    throw new Error(`${rec.artifact} is not a picture step`);
  }
  const doc = opts.doc ? read(opts.doc) : undefined;
  const bad = refusals(order, rec, doc, needsOf(rec.artifact));
  if (bad.length > 0) {
    for (const b of bad) console.log(`REFUSED ${b}`);
    process.exitCode = 1;
    return;
  }
  order.records.push(rec);
  if (rec.kind === 'sign-off') order.signed.push(rec.artifact);
  write(file, order);
  console.log(`RECORDED ${rec.artifact} ${rec.kind} by ${rec.role}`);
}

function main(argv) {
  const [cmd, file, rec, ...rest] = argv;
  const opts = {};
  const args = cmd === 'init' ? [rec, ...rest] : rest;
  for (let i = 0; i < args.length; i += 2) {
    if (args[i]?.startsWith('--')) opts[args[i].slice(2)] = args[i + 1];
  }
  if (cmd === 'init') init(file, opts);
  else if (cmd === 'step') step(file, rec, opts);
  else throw new Error('usage: visual-flow.mjs init|step <order.json> ...');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try { main(process.argv.slice(2)); } catch (err) {
    console.error(err.message);
    process.exitCode = 2;
  }
}
