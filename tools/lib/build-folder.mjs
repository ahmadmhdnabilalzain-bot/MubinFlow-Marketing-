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

/** A built folder as the launch puts it up: every file, and the form's
 * server settings that stand beside it. */
export function builtSite(dir) {
  const server = `${dir}.server.json`;
  return { files: filesUnder(dir).map((f) => ({
    path: f.split(path.sep).join('/'),
    bytes: fs.readFileSync(path.join(dir, f)) })),
  config: fs.existsSync(server) ? fs.readFileSync(server, 'utf8') : null };
}

/** The newest build record, its place among the order's builds and the
 * stamp that names it; null when the order has none. */
export function buildRecordOf(order) {
  const all = (order.records ?? []).filter((r) =>
    r.artifact === 'website-build' && r.buildDir);
  const rec = all.at(-1);
  return rec ? { rec, n: all.length,
    stamp: `${all.length}|${rec.buildDir}|${rec.finished ?? ''}` } : null;
}

/** An approval is in force: it is of the newest build and no other. */
export const approvalStands = (order) => Boolean(order.approved)
  && (!buildRecordOf(order)
    || order.approved.stamp === buildRecordOf(order).stamp);

/** Why `version` cannot name the newest build record; [] when it can. A
 * record that states its version is named by that one alone. */
export function versionFaults(order, version) {
  const b = buildRecordOf(order);
  if (!b) return ['build match: the order has no built page'];
  if (b.rec.version !== undefined && b.rec.version !== version) {
    return [`build match: version ${version} is not the build record's `
      + `version ${b.rec.version} (4qh)`];
  }
  return version < b.n ? [`build match: version ${version} is older than `
    + `the build record, the order's build ${b.n} (4qh)`] : [];
}

/** The order's newest build: { dir, sha256 }, or null when none is on
 * disk. `dir` is as the record names it, beside the order file. */
export function buildOf(order, orderFile) {
  const rec = buildRecordOf(order)?.rec;
  if (!rec || !orderFile) return null;
  const at = path.resolve(path.dirname(orderFile), rec.buildDir);
  return fs.existsSync(at)
    ? { dir: rec.buildDir, sha256: folderSha(at) } : null;
}

/** The first screens of the built folder: desktop English into `to`,
 * phone and Arabic (`ar/`) beside it; { phone, arabic } paths, null
 * where the build has no such page. */
export async function captureBuild(dir, to) {
  const { capture } = await import(new URL(
    '../../packages/web-capture/src/index.ts', import.meta.url).href);
  const site = await serve(dir);
  const beside = (name) => to.replace(/\.png$/, `-${name}.png`);
  const shoot = async (page, wanted) => {
    const out = fs.mkdtempSync(path.join(os.tmpdir(), 'build-capture-'));
    try {
      const r = await capture(`${site.origin}/${page}`,
        { allowLocal: true, out });
      if (!r.ok) throw new Error(`build match: capture ${r.why}`);
      fs.mkdirSync(path.dirname(to), { recursive: true });
      for (const [from, dest] of wanted) {
        fs.copyFileSync(path.join(out, from), dest);
      }
    } finally { fs.rmSync(out, { recursive: true, force: true }); }
  };
  try {
    await shoot('', [['desktop-first.png', to],
      ['phone-first.png', beside('phone')]]);
    const ar = fs.existsSync(path.join(dir, 'ar', 'index.html'));
    if (ar) await shoot('ar/', [['desktop-first.png', beside('arabic')]]);
    return { phone: beside('phone'), arabic: ar ? beside('arabic') : null };
  } finally { await site.close(); }
}
