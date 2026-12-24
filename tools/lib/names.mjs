// Which files may sit where: the hosted platform's deploy tool reads
// some names as its own, so only agents/<id>/agent.md may carry them.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { RESERVED } from './org.mjs';

const SKIP = new Set(['.git', 'node_modules', 'dist']);

function walkFiles(dir, base = '') {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const rel = base ? `${base}/${e.name}` : e.name;
    if (e.isDirectory()) {
      return SKIP.has(e.name) ? [] : walkFiles(path.join(dir, e.name), rel);
    }
    return [rel];
  });
}

/** Tracked files (git), or every file when the root is no checkout. */
export function trackedFiles(root) {
  // the list is over spawnSync's 1 MiB default: cut short, it would fail
  // and every ignored file (a Python environment) would be read as ours
  const r = spawnSync('git', ['-C', root, 'ls-files'],
    { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  if (r.error) throw r.error;
  const top = spawnSync('git', ['-C', root, 'rev-parse', '--show-toplevel'],
    { encoding: 'utf8' });
  const own = top.status === 0
    && fs.realpathSync(top.stdout.trim()) === fs.realpathSync(root);
  if (r.status === 0 && own) return r.stdout.split('\n').filter(Boolean);
  return walkFiles(root);
}

const AGENT_FILE = /^agents\/[^/]+\/agent\.md$/;

/** Only agents/<id>/agent.md under agents/; no reserved name elsewhere. */
export function checkReservedNames(root, files = trackedFiles(root)) {
  const out = [];
  for (const f of files) {
    const inAgents = f.startsWith('agents/');
    if (inAgents && !AGENT_FILE.test(f)) {
      out.push(`${f}: only agents/<id>/agent.md may sit under agents/`);
    } else if (!inAgents && !f.startsWith('skills/')
      && RESERVED.test(path.basename(f))) {
      out.push(`${f}: reserved name prefix`);
    }
  }
  return out;
}
