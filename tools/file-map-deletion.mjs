// The deletion test (LEDGER 5dr), to run on the final version:
//   node tools/file-map-deletion.mjs <scratch-dir> [--dry]
// Two copies of HEAD, one with the deletion list removed: web build,
// typecheck and every suite that reads files, then what differs.
// GitHub's check runs the rest on a branch.
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileMap } from './file-map.mjs';
import { commandsFor, notOk, onlyOnCut, readersOf }
  from './lib/file-map/deletion.mjs';

const ENV = { ...process.env, NO_PROXY: '127.0.0.1',
  ANTHROPIC_BASE_URL: 'http://127.0.0.1:9' }; // no model is ever called
const STEPS = [
  ['pnpm', '--filter', './apps/web', 'build'],
  ['pnpm', '-r', '--no-bail', '--if-present', 'typecheck']];

function copy(dir, list) {
  execFileSync('git', ['worktree', 'add', '-q', '--detach', dir]);
  for (const f of list) fs.rmSync(path.join(dir, f));
  execFileSync('pnpm', ['install', '--offline', '--frozen-lockfile'],
    { cwd: dir, stdio: 'ignore' });
}

/** Each command's exit code, and every failed test name. */
function run(dir, commands) {
  const failed = new Set();
  const codes = commands.map(([bin, ...args]) => {
    const r = spawnSync(bin, args, { cwd: dir, env: ENV,
      encoding: 'utf8', maxBuffer: 1 << 29 });
    notOk(`${r.stdout}`).forEach((n) => failed.add(n));
    return r.status;
  });
  return { codes, failed };
}

function report(commands, full, cut) {
  const steps = commands.filter((c, i) => full.codes[i] !== cut.codes[i])
    .map((c) => `differs: ${c.slice(0, 8).join(' ')}`);
  const tests = onlyOnCut(full.failed, cut.failed);
  console.log([...steps, ...tests.map((t) => `red only when deleted: ${t}`),
    `${steps.length} steps differ, ${tests.length} tests`].join('\n'));
  return steps.length + tests.length;
}

const [scratch, flag] = process.argv.slice(2);
if (!scratch) throw new Error('give a scratch folder');
const map = fileMap();
const commands = [...STEPS, ...commandsFor(readersOf(map))];
console.log(`${map.deletable.size} files to delete, `
  + `${readersOf(map).length} suites read files, ${commands.length} commands`);
if (flag !== '--dry') {
  copy(path.join(scratch, 'full'), []);
  copy(path.join(scratch, 'cut'), [...map.deletable]);
  const [full, cut] = ['full', 'cut']
    .map((d) => run(path.join(scratch, d), commands));
  process.exitCode = report(commands, full, cut) ? 1 : 0;
}
