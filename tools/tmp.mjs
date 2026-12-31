#!/usr/bin/env node
// Runs a test command with a temporary folder of its own and removes it
// afterwards, so no test leaves folders behind, pass or fail. The exit
// code is the command's. A test run also fails when it leaves a tracked
// file changed, or a new file that git would take.
// Usage: node tools/tmp.mjs [--tsx] <cmd> [args...]
// --tsx runs a node command with the TypeScript loader, for tests that
// import package sources.
import { execFileSync, spawn } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { sharedMarks } from './lib/shared-lists.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const STAND_IN = pathToFileURL(path.join(ROOT, 'tools', 'lib',
  'points-stand-in.mjs')).href;
const TEST_RUN = new RegExp("(^|/)tools/[^/]+\\.test\\.mjs$"
  + "|(^|/)(package-suites|test-core|test-ts)\\.mjs$"
  + "|^vitest\\.journeys\\.config\\.ts$");

/** Each file that differs from the last commit, new ones included (not
 * the ignored, but for the shared lists), with a mark of what it holds
 * now; empty outside a repository. */
function dirty(root) {
  const git = (...a) => execFileSync('git', a,
    { cwd: root, encoding: 'utf8', stdio: 'pipe' }).split('\0');
  let names;
  try {
    names = [...git('diff', '--name-only', '-z', 'HEAD'),
      ...git('ls-files', '--others', '--exclude-standard', '-z')];
  } catch { return new Map(); }
  return new Map([...sharedMarks(root), ...names.filter(Boolean).map((n) => {
    const f = path.join(root, n);
    return [n, fs.existsSync(f) && fs.statSync(f).isFile()
      ? crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex')
      : 'gone'];
  })]);
}

/** No test file of a tools run may take longer: a stuck one is named. */
export const LIMIT = '--test-timeout=900000';
export const limited = (args) => args.flatMap((a) => a === '--test'
  && !args.some((x) => x.startsWith('--test-timeout')) ? [a, LIMIT] : [a]);

/** Runs `cmd` with TMPDIR set to a new folder under `base`; resolves to
 * the exit code once the folder is gone. The name is short, because a
 * browser puts a socket inside it and socket paths are limited. */
export function withTmp(cmd, args, { base = os.tmpdir(), env = process.env,
  stdio = 'inherit', test = false } = {}) {
  const dir = fs.mkdtempSync(path.join(base, 'mf-'));
  // paid records stay in this folder too, never the home folder's
  // and a test run's spend lines, also from a child that dropped the
  // test runner's own mark: never the checkout's spend/
  const spend = test ? { MF_SPEND_ROOT: env.MF_SPEND_ROOT
    ?? path.join(dir, 'spend') } : {};
  // and its turns' points come from a stand-in seat, never a paid one
  const seats = test ? { NODE_OPTIONS:
    `${env.NODE_OPTIONS ?? ''} --import ${STAND_IN}`.trim() } : {};
  const child = spawn(cmd, args, { stdio, env: { ...env, ...spend, ...seats,
    TMPDIR: dir,
    MARKETING_PAID_JOBS: env.MARKETING_PAID_JOBS
      ?? path.join(dir, 'paid-jobs') } });
  const pass = (s) => child.kill(s);
  const signals = ['SIGINT', 'SIGTERM', 'SIGHUP'];
  for (const s of signals) process.on(s, pass);
  return new Promise((resolve) => {
    const end = (code) => {
      for (const s of signals) process.off(s, pass);
      fs.rmSync(dir, { recursive: true, force: true, maxRetries: 3 });
      resolve(code);
    };
    child.on('error', (e) => { console.error(e.message); end(1); });
    child.on('close', (code) => end(code ?? 1));
  });
}

/** `withTmp`, and for a test run the files it left changed or new: any
 * of them fails the run. */
export async function checked(cmd, args, { root = ROOT, ...opts } = {}) {
  const held = args.some((a) => TEST_RUN.test(a));
  const before = held ? dirty(root) : new Map();
  const code = await withTmp(cmd, args, { ...opts, test: held });
  const after = held ? dirty(root) : new Map();
  const changed = [...new Set([...before.keys(), ...after.keys()])]
    .filter((n) => before.get(n) !== after.get(n));
  return { code: code || (changed.length ? 1 : 0), changed };
}

if (process.argv[1]
  && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const argv = process.argv.slice(2);
  const tsx = argv[0] === '--tsx';
  const [cmd, ...args] = tsx ? argv.slice(1) : argv;
  if (!cmd) {
    console.error('usage: node tools/tmp.mjs [--tsx] <cmd> [args...]');
    process.exit(2);
  }
  const { code, changed } = await checked(cmd,
    limited(tsx ? ['--import', 'tsx', ...args] : args));
  for (const n of changed) {
    console.error(`a test left a file changed: ${n}`);
  }
  process.exitCode = code;
}
