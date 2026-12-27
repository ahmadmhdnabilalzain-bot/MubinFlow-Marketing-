#!/usr/bin/env node
// Runs one of the readers' rigs (rigs/README.md) on a throwaway checkout
// of the tree under proof, and judges what it printed: the scripts report,
// they do not pass or fail.
//   node tools/lead/proof/rigs.mjs media|social|website
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { judged, RIGS } from './rigs-judge.mjs';

const here = path.join(path.dirname(new URL(import.meta.url).pathname),
  'rigs');

function checkout(tree) {
  const at = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'rig-')), 't');
  execFileSync('git', ['worktree', 'add', '--quiet', '--detach', at, 'HEAD'],
    { cwd: tree });
  execFileSync('pnpm', ['install', '--frozen-lockfile', '--offline'],
    { cwd: at, stdio: 'ignore' });
  return at;
}

function said(script, args) {
  const r = spawnSync('bash', [path.join(here, script), ...args],
    { encoding: 'utf8', maxBuffer: 1 << 28 });
  process.stdout.write(`${r.stdout}${r.stderr}`);
  return r.stdout;
}

export function main(name, tree = process.cwd()) {
  const rig = RIGS[name];
  if (!rig) throw new Error(`no rig ${name}`);
  const at = checkout(tree);
  try {
    const rows = judged(name, rig.runs.map((args) =>
      said(rig.script, [at, ...args])));
    for (const [n, [ok, what]] of rows.entries()) {
      console.log(`${ok ? 'ok' : 'not ok'} ${n + 1} - ${what}`);
    }
    const bad = rows.filter(([ok]) => !ok).length
      + Math.max(0, rig.cases - rows.length);
    console.log(`ORDER CASES ${rows.length}, FAILED ${bad}`);
    return bad ? 1 : 0;
  } finally {
    execFileSync('git', ['worktree', 'remove', '--force', at],
      { cwd: tree });
  }
}

if (process.argv[1]
  && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = main(process.argv[2]);
}
