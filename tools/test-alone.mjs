#!/usr/bin/env node
// A package's tests in two passes: its files at once, then the ones in
// its alone.json one at a time. Those open a browser: they measure
// time, frames or a GPU context, which a runner busy with the other
// files does not give them.
import { spawnSync } from 'node:child_process';

const run = (args, env) => spawnSync('vitest',
  ['run', '--passWithNoTests', ...args, ...process.argv.slice(2)],
  { stdio: 'inherit', env: { ...process.env, ...env } }).status ?? 1;

const rest = run([], {});
const alone = run(['--no-file-parallelism'], { ALONE: '1' });
process.exit(rest || alone);
