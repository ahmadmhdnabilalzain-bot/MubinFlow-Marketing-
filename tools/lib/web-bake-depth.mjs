// The depth bake of a depth-relight mount (T28): at build time the
// order's own picture goes to the depth port, and the answer is kept
// as a file beside the picture, which the page reads in place of the
// in-page stand-in. With no model given the stand-in stays (the page
// makes it itself); a model that fails also leaves the stand-in, and
// the record says so. The depth is packed in two bytes per pixel (red
// is the high byte, green the low) so a PNG keeps 16 bits of it.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { register } from 'tsx/esm/api';
import { parseMounts } from './web-mounts.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname),
  '..', '..');
export const DEPTH_ID = 'depth-relight';
export const DEPTH_FILE = /^baked\/depth-[0-9a-f]{10}\.png$/;
const MAX = 512;
const MINE = /\sdata-mf-depth\s*=\s*("[^"]*"|'[^']*')/gi;
const pk = async (n) => {
  register();
  return import(path.join(ROOT, `packages/${n}/src/index.ts`));
};

function pixels(file) {
  const run = (cmd, args) => {
    const r = spawnSync(cmd, args, { maxBuffer: 1 << 28 });
    if (r.status !== 0) throw new Error(`${cmd} failed`);
    return r.stdout;
  };
  const s = JSON.parse(run('ffprobe', ['-v', 'error', '-select_streams',
    'v:0', '-show_entries', 'stream=width,height', '-of', 'json', file]))
    .streams[0];
  const k = Math.min(1, MAX / Math.max(s.width, s.height));
  const w = Math.max(2, Math.round(s.width * k));
  const h = Math.max(2, Math.round(s.height * k));
  const px = run('ffmpeg', ['-v', 'error', '-i', file, '-vf',
    `scale=${w}:${h}`, '-f', 'rawvideo', '-pix_fmt', 'rgba', '-']);
  return { w, h, px };
}

/** A depth map as a 16-bit packed PNG (see the top of this file). */
export function depthPng(fx, d) {
  const r = fx.marketingRaster(d.width, d.height);
  for (let i = 0; i < d.data.length; i++) {
    const q = Math.round(Math.min(1, Math.max(0, d.data[i])) * 65535);
    r.data.set([(q >> 8) / 255, (q & 255) / 255, 0, 1], i * 4);
  }
  return fx.marketingPng(r);
}

const srcOf = (inner) => /<img\b[^>]*\ssrc\s*=\s*("([^"]*)"|'([^']*)')/i
  .exec(inner);

/** Bakes the depth of every depth-relight mount that holds a picture of
 * the order. Returns { html, faults, baked } like the other bakes; a
 * `data-mf-depth` the model wrote itself is always dropped. */
export async function bakeDepth(html, ctx) {
  const mounts = parseMounts(html).filter((m) => m.id === DEPTH_ID
    && !m.broken);
  if (!mounts.length) return { html, faults: [], baked: [] };
  const dr = ctx.depthModel ? await pk('depth-relight') : null;
  const fx = ctx.depthModel ? await pk('image-effects') : null;
  const baked = [], faults = [];
  let out = html;
  for (const m of mounts.reverse()) {
    let open = m.open.replace(MINE, '');
    const img = srcOf(m.inner);
    const rel = img && (img[2] ?? img[3]).replace(/^\//, '');
    if (dr && rel && (ctx.files ?? []).includes(rel)) {
      const src = path.join(ctx.dir, rel);
      let got;
      try {
        const { w, h, px } = pixels(src);
        got = await dr.estimateDepth(fx.marketingFromRgba8(w, h, px),
          ctx.depthModel);
      } catch (e) {
        // a picture ffmpeg cannot read is the client's file to fix
        faults.push(`${DEPTH_ID}: the picture "${rel}" cannot be read: `
          + String(e.message).slice(0, 80));
        continue;
      }
      if (got.ok) {
        const png = depthPng(fx, got.depth);
        const name = `baked/depth-${crypto.createHash('sha256').update(png)
          .digest('hex').slice(0, 10)}.png`;
        fs.mkdirSync(path.join(ctx.dir, 'baked'), { recursive: true });
        fs.writeFileSync(path.join(ctx.dir, name), png);
        open = open.replace(/>$/, ` data-mf-depth="${name}">`);
        baked.push({ id: DEPTH_ID, files: [name], depth: {
          model: got.model, standIn: got.standIn, file: name } });
      } else baked.push({ id: DEPTH_ID, files: [], depth: {
        model: ctx.depthModel.id, standIn: true, fellBack: got.message } });
    }
    out = out.slice(0, m.start) + open + out.slice(m.start + m.open.length);
  }
  return { html: out, faults, baked };
}
