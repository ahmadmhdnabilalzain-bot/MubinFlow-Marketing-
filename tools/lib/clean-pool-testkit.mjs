// A throwaway repository for the clean pool's tests: proofs are filed
// with a commit that names its session, as the real ones are.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { add, faults, poolFiles, readRows } from './clean-pool-entry.mjs';

export const RUNNER = 'session_runner';

export function put(root, rel, text) {
  const file = path.join(root, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
}

export const git = (root, ...args) => execFileSync('git', ['-C', root,
  '-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgsign=false',
  ...args], { encoding: 'utf8' }).trim();

export const initRepo = (root) => git(root, 'init', '-q');

/** Writes a proof and commits it as `session`'s. */
export function file(root, rel, text, session = RUNNER) {
  put(root, rel, text);
  git(root, 'add', '--', rel);
  git(root, 'commit', '-q', '--allow-empty', '-m',
    `filed\n\nClaude-Session: https://claude.ai/code/${session}`);
}

export const PAGE = 'clean-pool/websites/light.md';
export const CASE = 'clean-pool/websites/cases/zentry.md';
export const W = 'session_writer';
export const R = 'session_reader';
const quiet = () => [];

export function pool() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'entry-'));
  initRepo(root);
  put(root, PAGE, '# Light\nSoft light.\n');
  file(root, 'docs/run.md', 'the run of light\n');
  file(root, 'docs/out.md', 'the job used light and zentry\n');
  return root;
}

export const full = { writer: W, tried: 'docs/run.md', used: 'docs/out.md',
  looker: 'lead', read: R, mended: 'nothing' };
export const enter = (root, rel = PAGE, more = {}) =>
  add(root, [rel], { ...full, ...more });
export const check = (root, more = {}) =>
  faults(root, { finder: quiet, ...more }).join('\n');
export const rows = (root) => readRows(root);
export const save = (root, list) => put(root, 'clean-pool/entries.json',
  JSON.stringify({ rows: list }));


/** Gives every file of a test pool its draft record. */
export function admit(root) {
  initRepo(root);
  file(root, 'docs/run.md', 'the run\n');
  for (const rel of poolFiles(root)) {
    const proof = rel.includes('/cases/') ? { read: R }
      : { tried: 'docs/run.md' };
    add(root, [rel], { writer: W, ...proof });
  }
}
