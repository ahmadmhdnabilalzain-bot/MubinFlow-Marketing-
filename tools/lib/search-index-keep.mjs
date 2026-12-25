// The finished meaning index is kept, not rebuilt: a release file named
// by the pool's hash (the latest one is the base when the pool has
// moved on). Fetched, then only changed sections are embedded again.
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { SPECS, loadStore } from './dense.mjs';

export const TAG = 'search-index';
export const BASE = 'https://github.com/ahmadmhdnabilalzain-bot/'
  + `MubinFlow-Marketing-/releases/download/${TAG}`;
const FILES = ['manifest.json', 'vectors.i8'];

/** The hash the index is kept under: the pool's index and the pins. */
export function poolHash(root) {
  const h = createHash('sha256');
  const dir = path.join(root, 'knowledge-index');
  const list = fs.readdirSync(dir).sort().map((f) => path.join(dir, f));
  for (const f of [...list, path.join(root, 'tools', 'model_pins.py')]) {
    h.update(fs.readFileSync(f));
  }
  return h.digest('hex').slice(0, 16);
}

export const has = (root) => SPECS.every((s) => fs.existsSync(path.join(
  root, s.dir, 'manifest.json')));

/** Packs the built index into `out` (a .tar.gz). */
export function pack(root, out) {
  const names = SPECS.flatMap((s) => FILES.map((f) => `${s.dir}/${f}`));
  const r = spawnSync('tar', ['-czf', out, '-C', root, ...names]);
  if (r.status !== 0) throw new Error(`the index was not packed: ${r.stderr}`);
}

// only the four known files are taken out, and each store must load
function unpack(root, tar) {
  const names = SPECS.flatMap((s) => FILES.map((f) => `${s.dir}/${f}`));
  const r = spawnSync('tar', ['-xzf', tar, '-C', root, ...names]);
  if (r.status !== 0) throw new Error(`the kept index is damaged: ${r.stderr}`);
  for (const s of SPECS) loadStore(root, s);
}

/** Fetches the kept index when this machine has none. Returns the file
 * it came from, or "" with the reason logged (then it is built). */
export async function fetchKept(root, { get = fetch, log = console.log,
  base = process.env.SEARCH_INDEX_URL || BASE } = {}) {
  if (has(root)) return '';
  for (const name of [`index-${poolHash(root)}.tar.gz`,
    'index-latest.tar.gz']) {
    let res;
    try { res = await get(`${base}/${name}`); } catch (e) {
      log(`[search] ${name} not fetched: ${e.message}`);
      continue;
    }
    if (!res.ok) { log(`[search] ${name} not kept (${res.status})`); continue; }
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kept-'));
    const tar = path.join(tmp, name);
    fs.writeFileSync(tar, Buffer.from(await res.arrayBuffer()));
    unpack(root, tar);
    fs.rmSync(tmp, { recursive: true });
    return name;
  }
  return '';
}
