#!/usr/bin/env node
// One leg of the tools tests, for CI legs that run side by side:
//   node tools/test-leg.mjs <i>/<n> [--list] [--kills]
// Files are dealt like cards by name, so neighbouring suites (the site
// builds, the film renders) land in different legs; the kill walks are
// dealt by their measured time. Every file is in exactly one leg. Same guard
// as test:tools (tools/tmp.mjs).
// The kill walks (--kills) have legs of their own and run one file at a
// time: each starts many processes and starves whatever runs beside it.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { checked } from './tmp.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// a file that runs alone is timed: over ten minutes fails the leg
const TIMED = ['--test-reporter=tap', '--test-reporter-destination=stdout',
  '--test-reporter=./tools/lib/long-files.mjs',
  '--test-reporter-destination=stdout'];

export const toolsTests = (root = ROOT) =>
  fs.readdirSync(path.join(root, 'tools'))
    .filter((f) => f.endsWith('.test.mjs')).sort().map((f) => `tools/${f}`);

// and the walks that run a process per write
const KILL_WALK = /(^|[/-])kill(ed)?[-.]|^tools\/paid-(yes|walk)-/;
export const isKillWalk = (file) => KILL_WALK.test(file);
export const testsOf = (kills, root = ROOT) =>
  toolsTests(root).filter((f) => isKillWalk(f) === kills);

const aLeg = (i, n) => {
  if (!(Number.isInteger(i) && Number.isInteger(n) && i >= 1 && i <= n)) {
    throw new Error(`no leg ${i} of ${n}`);
  }
};

export function legOf(files, i, n) {
  aLeg(i, n);
  return files.filter((_, at) => at % n === i - 1);
}

/** Seconds taken as the time of a kill walk not measured yet. */
export const UNMEASURED = 120;
export const killSeconds = (root = ROOT) => JSON.parse(fs.readFileSync(
  path.join(root, 'tools/kill-walk-seconds.json'), 'utf8')).seconds;

/** `n` legs of about the same time: the longest file first, each to the
 * leg with the least so far. `[{ files, seconds }]`, by name in each. */
export function byTime(files, n, seconds = killSeconds()) {
  const legs = Array.from({ length: n }, () => ({ files: [], seconds: 0 }));
  const took = (f) => seconds[f] ?? UNMEASURED;
  for (const f of [...files].sort((a, b) => took(b) - took(a)
    || a.localeCompare(b))) {
    const leg = legs.reduce((a, b) => (b.seconds < a.seconds ? b : a));
    leg.files.push(f);
    leg.seconds += took(f);
  }
  for (const leg of legs) leg.files.sort();
  return legs;
}

/** The files of leg `i` of `n`, as the CI job runs them. */
export function filesOf(kills, i, n) {
  aLeg(i, n);
  return kills ? byTime(testsOf(true), n)[i - 1].files
    : legOf(testsOf(false), i, n);
}

if (process.argv[1]
  && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [i, n] = String(process.argv[2]).split('/').map(Number);
  const kills = process.argv.includes('--kills');
  const files = filesOf(kills, i, n);
  if (process.argv.includes('--list')) console.log(files.join('\n'));
  else {
    console.log(`leg ${i} of ${n}: ${files.length} test files`);
    const one = kills ? ['--test-concurrency=1'] : [];
    const alone = [...one, ...(kills ? TIMED : [])];
    const { code, changed } = await checked('node',
      ['--import', 'tsx', ...alone, '--test', ...files]);
    for (const f of changed) {
      console.error(`a test left a file changed: ${f}`);
    }
    process.exitCode = code;
  }
}
