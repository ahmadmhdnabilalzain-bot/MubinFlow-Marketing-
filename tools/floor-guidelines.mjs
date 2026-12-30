#!/usr/bin/env node
// The floor-guidelines step (LEDGER 4mj, 4lc, 4mq, 4mu): the creative
// director's seat (Claude Sonnet 5.6) studies every floor study file and
// writes the guidelines, a seat on Claude Opus 5.6 checks them, no
// Gemini anywhere, and only an
// accepted set is written to skills/web-developer/library/floor/
// guidelines-*.md pages (linked from index.md) and the twin org/
// floor-guidelines.json. Nothing is written by hand.
//
//   node --import tsx tools/floor-guidelines.mjs --rehearse
//     scripted seats, no network, no cost: every gate, the checker and
//     the filing, in a copy; on a pass it writes the receipt.
//   node --import tsx tools/floor-guidelines.mjs --preflight --job INT-x
//     every input check of the live run, and nothing else.
//   node --import tsx tools/floor-guidelines.mjs --job INT-x
//     the live run (paid): it starts only after the preflight passes
//     and a rehearsal of the same inputs passed within the hour.
//
//   node --import tsx tools/floor-guidelines.mjs --mend mend.json
//     no model, no cost: named changes that follow a settled answer
//     (tools/lib/floor-mend.mjs).
//
//   [--out run.json] [--members module.mjs] [--root dir]
//   [--parts-dir dir] [--receipt file] [--max-age-min n]
// A paid run keeps its bought parts in <jobs folder>/<job>/floor-parts;
// `--parts-dir` is for a trial only.
// `--members` names a module exporting floorSeats(job) -> {writer,
// checker, ruler}, for a trial; by default the product's own seats are
// used.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { register } from 'tsx/esm/api';
import { floorGuideRows } from './lib/floor-guide-rows.mjs';
import { floorLoopRecord } from './lib/gen-loop-floor.mjs';
import { mendFloor } from './lib/floor-mend.mjs';
import { floorPartsDir } from './lib/bought-place.mjs';

register();
const here = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FLAGS = new Set(['rehearse', 'preflight']);

function parse(argv) {
  const opts = {};
  for (let i = 0; i < argv.length; i += 1) {
    if (!argv[i].startsWith('--')) throw new Error(`unexpected ${argv[i]}`);
    const k = argv[i].slice(2);
    if (FLAGS.has(k)) { opts[k] = true; continue; }
    opts[k] = argv[i + 1];
    i += 1;
  }
  return opts;
}

/** The facts of the job's folder that the preflight needs. */
async function jobFacts(job) {
  const u = await import('./lib/usage.mjs');
  const root = process.env.MF_JOBS_ROOT;
  const dir = root ? u.jobDir(root, job) : null;
  const cap = dir ? u.readCap(dir) : null;
  return cap === null ? null
    : { capUsd: cap, spentUsd: u.spentUsd(u.readUsage(dir)) };
}

/** `--parts-dir` is a trial's: a paid run's parts are its job's. */
function partsOf(job, o) {
  if (o['parts-dir'] && !o.members) {
    throw new Error('--parts-dir is for a trial (--members): a paid run '
      + 'keeps its parts in the job folder');
  }
  return floorPartsDir(job, o['parts-dir']);
}

function prices(model) {
  const t = JSON.parse(fs.readFileSync(path.join(here,
    'tools/lib/usage-prices.json'), 'utf8'));
  const rows = t.rows ?? t;
  const row = (k) => (rows[`anthropic/${model}:${k}`]
    ?? t[`anthropic/${model}:${k}`])?.micros;
  if (typeof row('in') !== 'number' || typeof row('out') !== 'number') {
    throw new Error(`no price for ${model} in tools/lib/usage-prices.json`);
  }
  return { inUsdPerToken: row('in') / 1e6, outUsdPerToken: row('out') / 1e6 };
}

async function main() {
  const o = parse(process.argv.slice(2));
  const root = o.root ? path.resolve(o.root) : here;
  const job = o.job ?? 'INT-floor-guidelines';
  const receipt = path.resolve(o.receipt
    ?? path.join(here, 'lab/w-floor-guide/rehearsal.json'));
  const m = await import('../packages/marketing/src/marketing/index.ts');
  if (o.mend) return mendRun(m, root, o.mend);
  const writerModel = m.MARKETING_FLOOR_WRITER_MODEL;
  const checkerModel = m.MARKETING_FLOOR_CHECKER_MODEL;
  if (o.rehearse) return rehearse(m, { root, receipt, writerModel,
    checkerModel, job });
  const study = m.marketingReadFloorStudy(root);
  const wp = prices(writerModel);
  const seats = o.members
    ? (await import(path.resolve(o.members))).floorSeats(job)
    : (await import('../packages/runner/src/floor-seats.ts'))
      .marketingFloorSeats(job, { root: here,
        writerCallUsd: writerCallUsd(m, study, wp),
        checkerCallUsd: Math.max(...m.marketingFloorCheckerCeilings(study)) });
  const pre = m.marketingFloorPreflight({ root, job, ...seats,
    prices: wp, cap: await jobFacts(job), live: !o.members,
    partsDir: partsOf(job, o) });
  console.log(`worst case USD ${pre.worstUsd.toFixed(2)} in all (writer `
    + `and checker, one cap; the checker's calls alone, at their ceilings, `
    + `USD ${pre.checkerCeilingUsd.toFixed(2)}), ${pre.plan.length} planned `
    + 'writer calls');
  const facts = await jobFacts(job);
  if (facts !== null) {
    console.log(`spent so far USD ${facts.spentUsd.toFixed(2)}; the job's `
      + `cap USD ${facts.capUsd} does not hold Claude seats (LEDGER 4nd)`);
  }
  const bad = [...pre.problems, ...(o.preflight || o.members ? []
    : m.marketingFloorReceiptProblems(receipt, pre.inputsHash, Date.now(),
      Number(o['max-age-min'] ?? 60) * 60_000))];
  if (bad.length > 0) return refuse(bad);
  if (o.preflight) { console.log('PREFLIGHT passed'); return; }
  await live(m, { root, job, seats, o });
}

/** What one writer call may cost at most: its question and its answer
 * limit, at the writer's prices (a call is held to this). */
function writerCallUsd(m, study, p) {
  const cost = (c) => c.inTokens * p.inUsdPerToken
    + c.limit * p.outUsdPerToken;
  return Math.ceil(Math.max(0.25, ...m.marketingFloorPlan(study).map(cost))
    * 100) / 100;
}

async function mendRun(m, root, file) {
  const contract = await import('../packages/contract/src/index.ts');
  try {
    const written = mendFloor({ ...m, ...contract }, root,
      JSON.parse(fs.readFileSync(file, 'utf8')),
      new Date().toISOString().slice(0, 10));
    console.log(`MENDED; wrote ${written.length} files`);
  } catch (e) {
    refuse([e.message]);
  }
}

function refuse(list) {
  for (const b of list) console.log(`REFUSED ${b}`);
  process.exitCode = 1;
}

async function rehearse(m, c) {
  const pre = m.marketingFloorPreflight({ root: c.root, job: c.job,
    writer: { id: 'w', vendor: 'anthropic', model: c.writerModel },
    checker: { id: 'c', vendor: 'anthropic', model: c.checkerModel },
    prices: prices(c.writerModel), cap: null, live: false });
  if (pre.problems.length > 0) return refuse(pre.problems);
  const r = await m.marketingFloorRehearse({ root: c.root,
    writerModel: c.writerModel, checkerModel: c.checkerModel });
  for (const s of r.steps) console.log(`PASSED ${s}`);
  if (!r.ok) return refuse(r.problems);
  m.marketingFloorWriteReceipt(c.receipt, { inputsHash: pre.inputsHash,
    at: new Date().toISOString(), rehearsal: { steps: r.steps,
      writerCalls: r.writerCalls, checkerCalls: r.checkerCalls,
      repairs: r.repairs, worstUsd: pre.worstUsd } });
  console.log(`REHEARSAL passed; receipt ${path.relative(here, c.receipt)}`);
}

async function live(m, { root, job, seats, o }) {
  const parts = partsOf(job, o);
  fs.mkdirSync(parts, { recursive: true });
  const run = await m.marketingFloorGuidelines({ root, ...seats,
    partsDir: parts });
  if (o.out) fs.writeFileSync(o.out, `${JSON.stringify(run, null, 1)}\n`);
  // the run is the five steps in its own form: file its loop record
  fs.writeFileSync(path.join(parts, 'loop.json'), JSON.stringify(
    floorLoopRecord(job, run, { writer: m.MARKETING_FLOOR_WRITER_MODEL,
      checker: m.MARKETING_FLOOR_CHECKER_MODEL }), null, 1));
  await floorGuideRows(job, run);
  if (run.status !== 'accepted') {
    console.log(`HELD for the operator: ${run.why}`);
    for (const t of run.talks) console.log(`TALK ${t.id}: ${t.state}`);
    process.exitCode = 1;
    return;
  }
  console.log(`ACCEPTED ${run.guidelines.general.length} general and `
    + `${run.guidelines.sectors.length} sectors after `
    + `${run.guidelines.rounds} round(s) back, USD ${run.costUsd.toFixed(2)}`);
  for (const f of run.files) console.log(`WROTE ${path.relative(root, f)}`);
}
main().catch((e) => { console.error(e); process.exitCode = 1; });
