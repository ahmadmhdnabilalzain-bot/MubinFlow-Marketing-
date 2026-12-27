#!/usr/bin/env node
// Proves one exact hash, before and after a merge:
//   node tools/lead/prove.mjs <hash> [--out dir] [--only a,b]
//     [--plant red,hang] [--base origin/main] [--jobs 3] [--background]
// A fresh work tree, an install, then every part with its own log and exit
// code. A verdict is kept, so the same command goes on after a restart; a
// part cut by its limit is NOT RUN and is run again. Exit 0 only where
// every part asked for passed.
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { browserEnv, MACHINE, partsOf, PER_TREE }
  from './prove-parts.mjs';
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
    jobs: Number(flag('jobs') ?? 3),
    background: argv.includes('--background') };
}

const HOST_SIX = 'packages/host-prod/tests/six-orders.test.ts';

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

/** `parts` over the `lanes` ({tree, env}), each lane one part at a time;
 * `row` hears every verdict as it comes. */
export async function prove(parts, lanes, out, say = console.log,
  row = () => {}) {
  fs.mkdirSync(path.join(out, 'results'), { recursive: true });
  const all = typeof lanes === 'string' ? [{ tree: lanes }] : lanes;
  const queue = [...parts.entries()];
  const rows = [];
  const lane = async ({ tree, env }) => {
    for (let next; (next = queue.shift());) {
      const [at, part] = next;
      const had = kept(out, part.name);
      const got = had ?? await runPart(part, tree, out, env);
      if (!had) {
        fs.writeFileSync(resultFile(out, part.name), JSON.stringify(got));
      }
      say(`${part.name}: ${got.status}${had ? ' (kept)' : ''}`);
      rows[at] = { name: part.name, ...got };
      row(rows.filter(Boolean));
    }
  };
  await Promise.all(all.map(lane));
  return rows;
}

/** The work tree of one lane under `out`, made once and set up. */
async function laneOf(root, hash, out, n) {
  const tree = path.join(out, `tree-${n}`);
  if (!fs.existsSync(path.join(tree, '.git'))) {
    git(root, 'worktree', 'add', '--quiet', '--detach', tree, hash);
  }
  const at = git(tree, 'rev-parse', 'HEAD');
  if (at !== hash) throw new Error(`${tree} is at ${at}, not ${hash}`);
  const setup = [...(n === 1 ? MACHINE : []),
    ...PER_TREE.map((p) => ({ ...p, name: `${p.name}@${n}` }))];
  const rows = await prove(setup, tree, out);
  return { tree, env: browserEnv(tree), rows };
}

const holds = (root, older, hash) => {
  try {
    git(root, 'merge-base', '--is-ancestor', older, hash);
    return true;
  } catch { return false; }
};

const GUARDED = ['packages/intake-reader/src/sdk-see.ts',
  'packages/runner/src/council-member.ts',
  'packages/runner/src/sdk-session.ts', 'packages/runner/src/sorter.ts',
  'tools/lib/claude-spawn.mjs'];

/** True where no test of `hash` can start a real model client: it holds
 * the commit that made it so, or every road to one imports the guard. */
export function guarded(root, hash) {
  if (holds(root, '7eaf52c2', hash)) return true;
  return GUARDED.every((f) => {
    try {
      return git(root, 'show', `${hash}:${f}`).includes('no-live-model');
    } catch { return false; }
  });
}

export async function main(argv, root = process.cwd()) {
  const a = argsOf(argv);
  if (!a.hash) throw new Error('usage: prove.mjs <hash> [--out dir]');
  const hash = git(root, 'rev-parse', `${a.hash}^{commit}`);
  const out = path.resolve(a.out
    ?? path.join(root, '..', `prove-${hash.slice(0, 10)}`));
  fs.mkdirSync(out, { recursive: true });
  if (a.background) return detach(argv, out);
  const lanes = [await laneOf(root, hash, out, 1)];
  for (let n = 2; n <= a.jobs; n += 1) {
    lanes.push(await laneOf(root, hash, out, n));
  }
  const { tree } = lanes[0];
  const sixOrders = guarded(root, hash);
  // without that guard the host's six orders is not run either: it is
  // taken out of the runner's own trees, and the table says so
  if (!sixOrders) {
    for (const l of lanes) fs.rmSync(path.join(l.tree, HOST_SIX),
      { force: true });
  }
  const all = [...partsOf(tree, { sixOrders }),
  ...sixOrders ? [] : [{ name: 'host-six-orders', cmd: null,
    why: `no model guard: ${HOST_SIX} is left out` }],
  ...a.plant.map((p) => PLANTS[p])];
  const asked = a.only ? all.filter((p) => a.only.includes(p.name)
    || p.name.startsWith('planted-')) : all;
  const setup = lanes.flatMap((l) => l.rows);
  const drift = todoDrift(root, a.base, hash);
  const write = (rows) => {
    const table = [tableOf(hash, [...setup, ...rows],
      setup.length + all.length), drift]
      .filter(Boolean).join('\n\n');
    fs.writeFileSync(path.join(out, 'table.md'), `${table}\n`);
    return table;
  };
  write([]);
  const rows = await prove(asked, lanes, out, console.log, write);
  console.log(write(rows));
  return [...setup, ...rows].every((r) => r.status === 'PASS') ? 0 : 1;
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
