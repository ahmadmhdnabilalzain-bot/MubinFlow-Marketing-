#!/usr/bin/env node
// Proves one exact hash, before and after a merge:
//   node tools/lead/prove.mjs <hash> [--out dir] [--only a,b]
//     [--plant red,hang] [--base origin/main] [--background]
// A fresh work tree, an install, then every part with its own log and exit
// code. A verdict is kept, so the same command goes on after a restart; a
// part cut by its limit is NOT RUN and is run again. Exit 0 only where
// every part asked for passed.
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { partsOf } from './prove-parts.mjs';
import { runPart } from './prove-run.mjs';
import { tableOf, todoDrift } from './prove-table.mjs';

const git = (cwd, ...a) =>
  execFileSync('git', a, { cwd, encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'] }).trim();

export function argsOf(argv) {
  const flag = (name) => {
    const i = argv.indexOf(`--${name}`);
    return i < 0 ? undefined : argv[i + 1];
  };
  return { hash: argv[0]?.startsWith('--') ? undefined : argv[0],
    out: flag('out'), only: flag('only')?.split(','),
    plant: flag('plant')?.split(',') ?? [],
    base: flag('base') ?? 'origin/main',
    background: argv.includes('--background') };
}

export const PLANTS = {
  red: { name: 'planted-red', cwd: '.', limit: 30,
    cmd: ['node', '-e', 'console.log("# fail 1");process.exit(1)'] },
  hang: { name: 'planted-hang', cwd: '.', limit: 3,
    cmd: ['node', '-e', 'setInterval(() => {}, 1000)'] },
};

const resultFile = (out, name) =>
  path.join(out, 'results', `${name.replace(/:/g, '-')}.json`);

/** The kept verdict of a part; a NOT RUN part has none. */
export function kept(out, name) {
  try {
    const got = JSON.parse(fs.readFileSync(resultFile(out, name), 'utf8'));
    return got.status === 'NOT RUN' ? undefined : got;
  } catch { return undefined; }
}

export async function prove(parts, tree, out, say = console.log) {
  fs.mkdirSync(path.join(out, 'results'), { recursive: true });
  const rows = [];
  for (const part of parts) {
    const had = kept(out, part.name);
    const got = had ?? await runPart(part, tree, out);
    if (!had) {
      fs.writeFileSync(resultFile(out, part.name), JSON.stringify(got));
    }
    say(`${part.name}: ${got.status}${had ? ' (kept)' : ''}`);
    rows.push({ name: part.name, ...got });
  }
  return rows;
}

/** The work tree of `hash` under `out`, made once. */
function treeOf(root, hash, out) {
  const tree = path.join(out, 'tree');
  if (!fs.existsSync(path.join(tree, '.git'))) {
    git(root, 'worktree', 'add', '--detach', tree, hash);
  }
  const at = git(tree, 'rev-parse', 'HEAD');
  if (at !== hash) throw new Error(`${tree} is at ${at}, not ${hash}`);
  return tree;
}

const holds = (root, older, hash) => {
  try {
    git(root, 'merge-base', '--is-ancestor', older, hash);
    return true;
  } catch { return false; }
};

export async function main(argv, root = process.cwd()) {
  const a = argsOf(argv);
  if (!a.hash) throw new Error('usage: prove.mjs <hash> [--out dir]');
  const hash = git(root, 'rev-parse', `${a.hash}^{commit}`);
  const out = path.resolve(a.out
    ?? path.join(root, '..', `prove-${hash.slice(0, 10)}`));
  fs.mkdirSync(out, { recursive: true });
  if (a.background) return detach(argv, out);
  const tree = treeOf(root, hash, out);
  const install = { name: 'install', cwd: '.', limit: 900,
    cmd: ['pnpm', 'install', '--frozen-lockfile'] };
  const first = await prove([install], tree, out);
  const all = [...partsOf(tree,
    { sixOrders: holds(root, '7eaf52c2', hash) }),
  ...a.plant.map((p) => PLANTS[p])];
  const asked = a.only ? all.filter((p) => a.only.includes(p.name)
    || p.name.startsWith('planted-')) : all;
  const rows = first[0].status === 'PASS'
    ? [...first, ...await prove(asked, tree, out)]
    : [...first, ...asked.map((p) => ({ name: p.name,
      status: 'NOT RUN', why: 'the install did not pass' }))];
  const table = `${tableOf(hash, rows, all.length + 1)}\n\n${
    todoDrift(root, a.base, hash)}\n`;
  fs.writeFileSync(path.join(out, 'table.md'), table);
  console.log(table);
  return rows.every((r) => r.status === 'PASS') ? 0 : 1;
}

function detach(argv, out) {
  const log = fs.openSync(path.join(out, 'prove.log'), 'a');
  const child = spawn(process.execPath, [process.argv[1],
    ...argv.filter((x) => x !== '--background')],
  { detached: true, stdio: ['ignore', log, log] });
  child.unref();
  console.log(`running as ${child.pid}; log ${path.join(out, 'prove.log')}`);
  return 0;
}

if (process.argv[1]
  && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2)).then((c) => { process.exitCode = c; },
    (e) => { console.error(e.message); process.exitCode = 2; });
}
