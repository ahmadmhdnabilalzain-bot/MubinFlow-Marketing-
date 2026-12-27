#!/usr/bin/env node
// A whole website order, sign-up to the 30-day window, three ways in both
// languages: the built page matches at once, is refused once, and is
// refused until a manager's release. Run in the tree under proof. It works
// on a copy of the journey tests; every seat is a stand-in.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { patched } from './website-order-edits.mjs';

const tree = process.cwd();
const copy = path.join(tree, 'tests', 'journeys-proof');
const config = path.join(tree, 'vitest.journeys-proof.config.ts');

const CASES = [
  ['matches at once', undefined],
  ['refused once', ['differs', 'match']],
  ['refused until released',
    ['differs', 'differs', 'differs', 'differs', 'match']],
];

function prepare() {
  fs.rmSync(copy, { recursive: true, force: true });
  fs.cpSync(path.join(tree, 'tests', 'journeys'), copy, { recursive: true });
  for (const [name, text] of patched(copy)) {
    fs.writeFileSync(path.join(copy, name), text);
  }
  const was = fs.readFileSync(path.join(tree, 'vitest.journeys.config.ts'),
    'utf8');
  fs.writeFileSync(config, was.replaceAll('tests/journeys/',
    'tests/journeys-proof/'));
}

function one(file, verdicts) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'order-'));
  const env = { ...process.env, TMPDIR: tmp };
  if (verdicts) env.WL_MATCH = JSON.stringify(verdicts);
  else delete env.WL_MATCH;
  // the matching walk is the tree's own, untouched
  const [at, folder] = verdicts ? [config, 'journeys-proof']
    : ['vitest.journeys.config.ts', 'journeys'];
  return spawnSync('pnpm', ['exec', 'vitest', 'run', '-c', at,
    `tests/${folder}/${file}`], { cwd: tree, env, stdio: 'inherit' })
    .status === 0;
}

let bad = 0;
let ran = 0;
try {
  prepare();
  for (const file of ['website-launch.test.ts',
    'website-launch-ar.test.ts']) {
    for (const [name, verdicts] of CASES) {
      const ok = one(file, verdicts);
      ran += 1;
      bad += ok ? 0 : 1;
      console.log(`${ok ? 'ok' : 'not ok'} ${ran} - ${file}: ${name}`);
    }
  }
} finally {
  fs.rmSync(copy, { recursive: true, force: true });
  fs.rmSync(config, { force: true });
}
// the inner runs print counts of their own: these two lines are the part's
console.log(`ORDER CASES ${ran}, FAILED ${bad}`);
process.exitCode = bad || !ran ? 1 : 0;
