#!/usr/bin/env node
// Deletes a branch (remote, then local if present) only with a reason,
// and logs one JSON line per delete to org/branch-deletes.jsonl.
// Ledger 4lr: branch clean-up is the lead's call, and it is recorded.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const PROTECTED = ['main', 'claude/magical-wright-yhgtbn'];
export const LOG = 'org/branch-deletes.jsonl';

export function parseArgs(argv) {
  const out = { branch: '', reason: '', dryRun: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--dry-run') out.dryRun = true;
    else if (a === '--reason') out.reason = argv[++i] ?? '';
    else if (!out.branch) out.branch = a;
  }
  return out;
}

/** The branches the open pull requests to main come from: the one in
 * use is the integration branch, whatever its name. A remote on this
 * disk holds no pull requests. Throws when GitHub cannot be asked. */
export function openHeads(cwd) {
  const url = git(cwd, ['remote', 'get-url', 'origin']);
  if (url.startsWith('file:') || fs.existsSync(path.resolve(cwd, url))) {
    return [];
  }
  return execFileSync('gh', ['api',
    'repos/{owner}/{repo}/pulls?state=open&base=main&per_page=100',
    '--jq', '.[].head.ref'], { cwd, encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'] }).split('\n').filter(Boolean);
}

export function refusal({ branch, reason }, heads = []) {
  if (!branch) return 'a branch name is required';
  if (!reason || !reason.trim()) return 'a non-empty --reason is required';
  // git matches a partial ref too: heads/main deletes main
  const bare = branch.replace(/^(refs\/)?(remotes\/)?(origin\/|heads\/)*/,
    '');
  if ([...PROTECTED, ...heads].includes(bare)) {
    return `refusing to delete ${bare}`;
  }
  return '';
}

function git(cwd, args) {
  return execFileSync('git', args, { cwd, encoding: 'utf8' }).trim();
}

function ok(cwd, args) {
  try { git(cwd, args); return true; } catch { return false; }
}

export function branchHead(cwd, branch) {
  for (const ref of [`origin/${branch}`, branch]) {
    try { return git(cwd, ['rev-parse', '--verify', ref]); } catch {}
  }
  return '';
}

function heldByPull(args, cwd) {
  let heads;
  try { heads = openHeads(cwd); } catch (e) {
    return 'cannot tell which branch the open pull request to main comes '
      + `from, so nothing is deleted: ${e.message.split('\n')[0]}`;
  }
  return refusal(args, heads);
}

export function run(argv, cwd = process.cwd()) {
  const args = parseArgs(argv);
  const why = refusal(args) || heldByPull(args, cwd);
  if (why) return { code: 1, message: why };
  const { branch, reason, dryRun } = args;
  const head = branchHead(cwd, branch);
  if (!head) return { code: 1, message: `unknown branch ${branch}` };
  const entry = { date: new Date().toISOString(), branch, reason, head };
  if (dryRun) return { code: 0, dryRun: true, entry };
  git(cwd, ['push', 'origin', '--delete', branch]);
  if (ok(cwd, ['rev-parse', '--verify', `refs/heads/${branch}`])) {
    git(cwd, ['branch', '-D', branch]);
  }
  const file = path.join(cwd, LOG);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.appendFileSync(file, JSON.stringify(entry) + '\n');
  return { code: 0, dryRun: false, entry };
}

function main() {
  const res = run(process.argv.slice(2));
  if (res.code) {
    console.error(`branch-delete: ${res.message}`);
    process.exit(res.code);
  }
  const tag = res.dryRun ? 'dry run, nothing deleted' : 'deleted';
  console.log(`branch-delete: ${tag}`);
  console.log(JSON.stringify(res.entry));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
