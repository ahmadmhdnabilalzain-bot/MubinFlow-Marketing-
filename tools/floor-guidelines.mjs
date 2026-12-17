#!/usr/bin/env node
// The floor-guidelines step (LEDGER 4mj, 4lc): the creative director's
// seat studies every floor study file and writes the guidelines, a seat
// of the other model family checks them, and only an accepted set is
// written to skills/web-developer/library/floor/guidelines.md and its
// JSON twin. Paid calls go through the usage gateway under an internal
// job; nothing is written by hand.
//
//   node --import tsx tools/floor-guidelines.mjs [--job INT-name]
//     [--out run.json] [--members module.mjs] [--root dir] [--parts-dir dir]
//
// `--members` names a module exporting floorSeats(job) -> {writer,
// checker}, for a trial; by default the product's own seats are used.
// `--root` names another repository root, for a trial.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { register } from 'tsx/esm/api';

register();
const here = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function parse(argv) {
  const opts = {};
  for (let i = 0; i < argv.length; i += 1) {
    if (!argv[i].startsWith('--')) throw new Error(`unexpected ${argv[i]}`);
    opts[argv[i].slice(2)] = argv[i + 1];
    i += 1;
  }
  return opts;
}

async function main() {
  const opts = parse(process.argv.slice(2));
  const root = opts.root ? path.resolve(opts.root) : here;
  const job = opts.job ?? 'INT-floor-guidelines';
  const seats = opts.members
    ? (await import(path.resolve(opts.members))).floorSeats(job)
    : (await import('../packages/runner/src/floor-seats.ts'))
      .marketingFloorSeats(job, { root: here });
  const { marketingFloorGuidelines } = await import(
    '../packages/marketing/src/marketing/index.ts');
  const run = await marketingFloorGuidelines({ root, ...seats,
    ...(opts['parts-dir'] ? { partsDir: path.resolve(opts['parts-dir']) }
      : {}) });
  if (opts.out) fs.writeFileSync(opts.out, `${JSON.stringify(run, null, 1)}\n`);
  if (run.status !== 'accepted') {
    console.log(`HELD for the operator: ${run.why}`);
    process.exitCode = 1;
    return;
  }
  console.log(`ACCEPTED ${run.guidelines.general.length} general and `
    + `${run.guidelines.sectors.length} sectors after `
    + `${run.guidelines.rounds} round(s) back, USD ${run.costUsd.toFixed(2)}`);
  for (const f of run.files) console.log(`WROTE ${path.relative(root, f)}`);
}
main().catch((e) => { console.error(e); process.exitCode = 1; });
