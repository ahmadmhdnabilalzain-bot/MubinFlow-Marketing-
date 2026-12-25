#!/usr/bin/env node
// Makes the knowledge search whole on this machine: the pinned Python
// runtime (tools/rerank-requirements.txt) in .cache/search-venv, the
// pinned models (revision and SHA-256, tools/model_pins.py) and the
// meaning index (tools/build-embeddings.mjs), then proves it.
//   npm run search:setup       an explicit command, never at install
// The kept index is fetched first (tools/lib/search-index-keep.mjs), so
// only changed sections are embedded again.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { VENV_PYTHON } from './lib/rerank-client.mjs';
import { fetchKept, pack, poolHash } from './lib/search-index-keep.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const CACHE = path.join(ROOT, '.cache');
const TRIES = 3;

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

async function prove() {
  const { searchHealth } = await import('./lib/search-health.mjs');
  const h = searchHealth(ROOT);
  if (!h.ok) throw new Error(h.note);
  console.log(`[search] ready: ${h.note}`);
}

/** --pack <dir>: the files a release keeps. */
function keep(dir) {
  fs.mkdirSync(dir, { recursive: true });
  for (const name of [`index-${poolHash(ROOT)}.tar.gz`,
    'index-latest.tar.gz']) pack(ROOT, path.join(dir, name));
}

async function main(argv) {
  if (argv[0] === '--pack') return keep(argv[1]);
  fs.mkdirSync(CACHE, { recursive: true });
  const python = process.env.RERANK_PYTHON || VENV_PYTHON;
  runtime(python);
  step(python, ['tools/embed.py', '--prefetch']);
  step(python, ['tools/rerank.py', '--prefetch']);
  const from = await fetchKept(ROOT);
  if (from) console.log(`[search] kept index fetched: ${from}`);
  step(process.execPath, ['tools/build-embeddings.mjs']);
  return prove();
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await main(process.argv.slice(2));
}
