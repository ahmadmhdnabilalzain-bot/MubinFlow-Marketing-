// The built version of an order as it stands on disk (LEDGER 4qh): its
// folder, the fingerprint of every file in it, and the picture of its
// first screen taken by web-capture from that folder, served locally.
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { serve } from './site-qa-serve.mjs';

export const fileSha = (file) => `sha256:${crypto.createHash('sha256')
  .update(fs.readFileSync(file)).digest('hex')}`;

const filesUnder = (dir) => fs.readdirSync(dir, { recursive: true })
  .map(String).filter((f) => fs.statSync(path.join(dir, f)).isFile())
  .sort();

/** One fingerprint over every file of the folder, names included. */
export function folderSha(dir) {
  const h = crypto.createHash('sha256');
  for (const f of filesUnder(dir)) {
    h.update(`${f}\0${fileSha(path.join(dir, f))}\n`);
  }
  return `sha256:${h.digest('hex')}`;
}

/** The order's newest build: { dir, sha256 }, or null when none is on
 * disk. `dir` is as the record names it, beside the order file. */
export function buildOf(order, orderFile) {
  const rec = (order.records ?? []).findLast((r) =>
    r.artifact === 'website-build' && r.buildDir);
  if (!rec || !orderFile) return null;
  const at = path.resolve(path.dirname(orderFile), rec.buildDir);
  return fs.existsSync(at)
    ? { dir: rec.buildDir, sha256: folderSha(at) } : null;
}

/** Captures the first desktop screen of the built folder into `to`. */
export async function captureBuild(dir, to) {
  const { capture } = await import(new URL(
    '../../packages/web-capture/src/index.ts', import.meta.url).href);
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'build-capture-'));
  const site = await serve(dir);
  try {
    const r = await capture(`${site.origin}/`, { allowLocal: true, out });
    if (!r.ok) throw new Error(`build match: capture ${r.why}`);
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.copyFileSync(path.join(out, 'desktop-first.png'), to);
  } finally {
    await site.close();
    fs.rmSync(out, { recursive: true, force: true });
  }
}
