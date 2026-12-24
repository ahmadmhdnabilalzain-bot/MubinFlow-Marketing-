// The build step behind alpha-loop (parity-alpha-hevc, A05b). When the
// order gives a folder of cut-out frames (PNG with alpha) in `frames`,
// the build makes the loop's web forms beside the page: the VP9 alpha
// WebM, the image sequence, and a HEVC alpha .mov where this machine
// has an encoder for it (hevc_videotoolbox, macOS only). Where there is
// none the .mov is left out and the reason is carried to the page; the
// WebM and the sequence are the floor. Nothing is faked.
import { CLASSES, rateFault } from './frame-rate.mjs';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { register } from 'tsx/esm/api';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const FRAME = /\.png$/i;
export const FRAMES_MAX = 240;

const rel = (v) => String(v).replace(/^\//, '').replace(/\/+$/, '');

/** { faults, extra } for alpha-loop; extra is empty with no `frames`. */
export async function alphaBuild(props, inner, ctx) {
  const given = String(props.frames ?? '');
  if (!given) return { faults: [], extra: {} };
  const at = `alpha-loop: "frames"`, dir = rel(given);
  const list = (ctx.files ?? []).filter((f) =>
    f.startsWith(`${dir}/`) && !f.slice(dir.length + 1).includes('/')
    && FRAME.test(f)).sort();
  if (list.length < 2) return { faults: [`${at} must be a folder of this `
    + `order holding at least two PNG frames; "${given}" holds `
    + `${list.length}`], extra: {} };
  if (list.length > FRAMES_MAX) return { faults: [`${at} holds ${
    list.length} frames; at most ${FRAMES_MAX}`], extra: {} };
  const fps = Number(props.fps ?? CLASSES.animation.deliver);
  if (rateFault('animation', fps)) return { faults: [`alpha-loop: "fps" `
    + rateFault('animation', fps)], extra: {} };
  const tag = crypto.createHash('sha256').update(list.join('|'))
    .digest('hex').slice(0, 8);
  const out = path.join('media', `alpha-${tag}`);
  register();
  const { packWebAlpha } = await import(path.join(ROOT,
    'packages/edit/src/web-alpha.ts'));
  let r;
  try {
    r = await packWebAlpha({ source: { dir: path.join(ctx.dir, dir),
      pattern: path.basename(list[0]).replace(/\d+/, (n) =>
        `%0${n.length}d`) }, fps,
    outDir: path.join(ctx.dir, out), name: 'loop' });
  } catch (e) {
    return { faults: [`alpha-loop: ${String(e.message).replace(
      /^web alpha refused: /, 'the frames were refused: ')}`], extra: {} };
  }
  const m = r.manifest;
  return { faults: [], extra: {
    webm: `${out}/${m.webm}`, mov: m.mov ? `${out}/${m.mov}` : '',
    movReason: r.movReason ?? '',
    sequence: { count: m.sequence.count, base: `${out}/`,
      pattern: m.sequence.pattern },
    frames: '' } };
}
