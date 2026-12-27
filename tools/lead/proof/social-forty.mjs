#!/usr/bin/env node
// Our own social order walked for 40 days, ten ways. Run in the tree
// under proof: the walk is put beside its libraries for the run, each case
// in its own process with an empty folder and an empty pool, and what a
// run adds under jobs/ and spend/ is taken away again.
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const CASES = ['clean', 'writer', 'writer-end', 'writer-5', 'seat',
  'seat-end', 'seat-5', 'lost1', 'lost2', 'lost3'];
const tree = process.cwd();
const walk = path.join(tree, 'tools', 'lib', 'zz-forty.mjs');
const pool = path.join(tree, 'pool');
const aside = path.join(tree, 'pool-aside');

const status = () => execFileSync('git', ['status', '--porcelain',
  '--untracked-files=all', '--', 'jobs', 'spend'],
{ cwd: tree, encoding: 'utf8' }).split('\n').filter(Boolean);

/** Undoes only what has changed since `had`. */
function restore(had) {
  for (const line of status().filter((l) => !had.includes(l))) {
    const file = line.slice(3);
    if (line.startsWith('??')) fs.rmSync(path.join(tree, file));
    else execFileSync('git', ['checkout', '--', file], { cwd: tree });
  }
}

function one(name) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'forty-'));
  const had = status();
  const kept = fs.existsSync(pool);
  if (kept) fs.renameSync(pool, aside);
  fs.mkdirSync(pool);
  try {
    return spawnSync(process.execPath, ['--import', 'tsx', walk, name, dir],
      { cwd: tree, stdio: 'inherit', timeout: 600_000 }).status === 0;
  } finally {
    fs.rmSync(pool, { recursive: true, force: true });
    if (kept) fs.renameSync(aside, pool);
    restore(had);
  }
}

const rule = path.join(tree, 'tools', 'lib', 'zz-delay-lines.mjs');
const beside = (name) => fileURLToPath(new URL(name, import.meta.url));
fs.copyFileSync(beside('social-forty-walk.mjs'), walk);
fs.copyFileSync(beside('delay-lines.mjs'), rule);
let bad = 0;
try {
  for (const name of CASES) bad += one(name) ? 0 : 1;
} finally {
  fs.rmSync(walk, { force: true });
  fs.rmSync(rule, { force: true });
}
console.log(`ORDER CASES ${CASES.length}, FAILED ${bad}`);
process.exitCode = bad ? 1 : 0;
