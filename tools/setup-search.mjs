#!/usr/bin/env node
// Makes the knowledge search whole on this machine: the pinned Python
// runtime (tools/rerank-requirements.txt) in .cache/search-venv, the
// pinned models (revision and SHA-256, tools/model_pins.py) and the
// meaning index (tools/build-embeddings.mjs), then proves it.
//   npm run search:setup
//   --postinstall  as run by `pnpm install`: the index is built in the
//                  background (log: .cache/search-index.log)
// `pnpm install` skips it in CI (its job runs it itself), in the
// production image (RERANK_PYTHON is set) and with SEARCH_SETUP=off.
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { VENV_PYTHON } from './lib/rerank-client.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const CACHE = path.join(ROOT, '.cache');
const LOCK = path.join(CACHE, 'search-index.pid');
const LOG = path.join(CACHE, 'search-index.log');
const TRIES = 3;

/** Why `pnpm install` leaves the search as it is, or "". */
export function skipWhy(env) {
  if (env.SEARCH_SETUP === 'off') return 'SEARCH_SETUP=off';
  if (env.CI) return 'CI runs npm run search:setup where it needs it';
  if (env.RERANK_PYTHON) return 'RERANK_PYTHON names the runtime';
  return '';
}

/** Runs a step, again after a fault (a passing network error), and
 * fails loudly after the last try. */
export function step(cmd, args, run = spawnSync) {
  for (let i = 1; ; i++) {
    const r = run(cmd, args, { cwd: ROOT, stdio: 'inherit' });
    if (r.status === 0) return;
    const name = `${path.basename(cmd)} ${args.join(' ')}`;
    if (i === TRIES) throw new Error(`search setup failed at: ${name}`);
    console.warn(`[search] try ${i} of ${TRIES} failed: ${name}`);
  }
}

function runtime(python) {
  if (process.env.RERANK_PYTHON) return;
  if (!fs.existsSync(VENV_PYTHON)) {
    step('python3', ['-m', 'venv', path.join(CACHE, 'search-venv')]);
  }
  step(python, ['-m', 'pip', 'install', '-q', '--disable-pip-version-check',
    '-r', 'tools/rerank-requirements.txt',
    '-c', 'packages/host-prod/deploy/rerank-constraints.txt']);
}

const alive = (pid) => {
  try { process.kill(pid, 0); return true; } catch { return false; }
};

function background() {
  const old = fs.existsSync(LOCK) ? Number(fs.readFileSync(LOCK, 'utf8')) : 0;
  if (old && alive(old)) return console.log('[search] index already building');
  const out = fs.openSync(LOG, 'w');
  const p = spawn(process.execPath, ['tools/build-embeddings.mjs'],
    { cwd: ROOT, detached: true, stdio: ['ignore', out, out] });
  fs.writeFileSync(LOCK, String(p.pid));
  p.unref();
  console.log('[search] the meaning index is building in the background '
    + '(about 30 minutes the first time; log: .cache/search-index.log). '
    + 'Until it ends, making and reviewing steps stop and say why.');
}

async function prove() {
  const { searchHealth } = await import('./lib/search-health.mjs');
  const h = searchHealth(ROOT);
  if (!h.ok) throw new Error(h.note);
  console.log(`[search] ready: ${h.note}`);
}

async function main(argv) {
  const post = argv.includes('--postinstall');
  const skip = post ? skipWhy(process.env) : '';
  if (skip) return console.log(`[search] setup not run: ${skip}`);
  fs.mkdirSync(CACHE, { recursive: true });
  const python = process.env.RERANK_PYTHON || VENV_PYTHON;
  runtime(python);
  step(python, ['tools/embed.py', '--prefetch']);
  step(python, ['tools/rerank.py', '--prefetch']);
  if (post) return background();
  step(process.execPath, ['tools/build-embeddings.mjs']);
  return prove();
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await main(process.argv.slice(2));
}
