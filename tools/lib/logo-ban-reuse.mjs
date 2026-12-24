// Logo gate: ownable marks (LEDGER 4ta ruling 4; owner items 17, 18,
// 143, 145; 5be). A library mark is study only, never starting geometry:
// the symbol is generated, then cut as a clean vector master. The
// delivered mark carries a bespoke cut or proportion, is no library mark,
// and is never (nor a near copy by shape) delivered to two clients.
import { bboxOf, inkMask, render, viewBoxOf } from './logo-ban-raster.mjs';

const fault = (ban, code, msg) => `ban-${ban} ${code}: ${msg}`;
const N = 64;
export const NEAR = 0.9;
export const AS_IS = 0.97;

/** The silhouette of a mark, cut to its ink box and fitted into a 64
 * square (aspect kept): a 0/1 array. */
export async function silhouette(svg) {
  const vb = viewBoxOf(svg);
  const w = 256, h = Math.max(1, Math.round(256 * vb.h / vb.w));
  const mask = inkMask(await render(svg, w, h));
  const b = bboxOf(mask);
  const out = new Uint8Array(N * N);
  if (!b) return out;
  const bw = b.x1 - b.x0 + 1, bh = b.y1 - b.y0 + 1, k = Math.max(bw, bh) / N;
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const sx = Math.floor(b.x0 + (x - (N - bw / k) / 2) * k);
      const sy = Math.floor(b.y0 + (y - (N - bh / k) / 2) * k);
      if (sx >= b.x0 && sx <= b.x1 && sy >= b.y0 && sy <= b.y1) {
        out[y * N + x] = mask.m[sy * w + sx];
      }
    }
  }
  return out;
}

/** Intersection over union of two silhouettes, 0..1. */
export function overlap(a, b) {
  let i = 0, u = 0;
  for (let k = 0; k < a.length; k++) {
    if (a[k] && b[k]) i++;
    if (a[k] || b[k]) u++;
  }
  return u ? i / u : 0;
}

/** Items 17, 18, 143, 145 and ruling 4. `cand`: { svg, client, spec:
 * { origin, cut } }; `library` and `delivered`: [{ id, client?, svg }]. */
export async function reuseFaults(cand, library = [], delivered = []) {
  const out = [];
  const o = cand.spec?.origin;
  if (!['drawn', 'generated'].includes(o)) {
    out.push(fault(17, 'origin', `origin "${o ?? 'none'}" is not `
      + 'drawn or generated (no library start, 5be; no stock vectors, even '
      + 'changed slightly)'));
  }
  if (!cand.spec?.cut || !cand.spec?.cut.kind || !cand.spec?.cut.note) {
    out.push(fault(143, 'no-bespoke-cut', 'no bespoke optical cut or '
      + 'proportion is recorded for this client'));
  }
  const mine = await silhouette(cand.svg);
  for (const l of library) {
    const v = overlap(mine, await silhouette(l.svg));
    if (v >= AS_IS) out.push(fault(145, 'library-as-is', `matches library `
      + `mark ${l.id} at ${v.toFixed(2)}: a library mark is never delivered `
      + 'as it stands'));
  }
  for (const d of delivered.filter((x) => x.client !== cand.client)) {
    const v = overlap(mine, await silhouette(d.svg));
    if (v >= NEAR) out.push(fault(18, 'near-copy', `${v.toFixed(2)} like `
      + `${d.id} delivered to another client`));
  }
  return out;
}
