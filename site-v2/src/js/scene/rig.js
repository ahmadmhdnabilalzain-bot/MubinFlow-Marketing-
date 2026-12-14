// The camera path. Four poses, one per chapter; scroll sets t from 0 to
// 3 and the camera eases between them with a hold at each (the camera is
// data, not code). `sx` and `sy` place the subject beside the copy.
import { Vector3 } from "three";

export const POSES = [
  { dir: [0.14, 0.16, 0.97], tgt: [0.4, 2.0, -9], fov: 36,
    fit: 16, fitP: 9, tgtP: [-0.8, 2.2, -5], share: 0.62, sx: 0.27,
    sy: 0, py: 0.2 },
  { dir: [0.45, 0.03, 0.89], tgt: [-1.4, 2.0, 0], fov: 36,
    fit: 4.8, fitP: 4.8, share: 0.5, sx: 0.24, sy: 0, py: 0.2 },
  { dir: [-0.38, 0.04, 0.92], tgt: [3.4, 1.5, -16], fov: 36,
    fit: 6.4, fitP: 6.4, dirP: [-0.9, 0.05, 0.43], share: 0.5,
    sx: -0.24, sy: 0, py: 0.2 },
  { dir: [0.2, 0.5, 0.84], tgt: [0, 1.5, -46], fov: 48,
    fit: 12, fitP: 11, share: 0.9, sx: 0, sy: 0.16, py: 0.26 },
];

for (const p of POSES) {
  p.tgtP = p.tgtP || p.tgt;
  p.dirP = p.dirP || p.dir;
}

const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const ease = (x) => x * x * (3 - 2 * x);
const mix = (a, b, e) => a + (b - a) * e;
const mixV = (a, b, e) => a.map((v, i) => mix(v, b[i], e));

/** The pose at t (0 to N-1): a hold, then a move, then a hold. */
export function sample(t) {
  const n = POSES.length;
  const i = clamp(Math.floor(t), 0, n - 2);
  const e = ease(clamp((t - i - 0.18) / 0.64, 0, 1));
  const a = POSES[i], b = POSES[i + 1];
  const o = {};
  for (const k of Object.keys(a)) {
    o[k] = Array.isArray(a[k]) ? mixV(a[k], b[k], e) : mix(a[k], b[k], e);
  }
  return o;
}

const dir = new Vector3();

export function createRig(camera, { rtl }) {
  const size = { w: 1, h: 1 };
  const look = new Vector3();
  return {
    resize(w, h) { size.w = w; size.h = h; camera.aspect = w / h; },
    /** Place the camera for scroll position t and pointer offset. */
    update(t, pointer) {
      const p = sample(t);
      const aspect = size.w / size.h;
      camera.fov = p.fov;
      look.set(...(aspect < 0.9 ? p.tgtP : p.tgt));
      camera.position.copy(look).addScaledVector(
        dir.set(...(aspect < 0.9 ? p.dirP : p.dir)).normalize(),
        distance(p, aspect));
      camera.position.x += pointer.x * 0.35;
      camera.position.y += pointer.y * 0.18;
      camera.lookAt(look);
      offset(camera, size, p, aspect, rtl);
      camera.updateProjectionMatrix();
    },
  };
}

/** How far the camera stands so the subject takes its share of the
 * width: half the viewport beside the copy, nearly all of it on a phone. */
function distance(p, aspect) {
  const half = Math.tan((p.fov * Math.PI) / 360);
  const phone = aspect < 0.9;
  const share = phone ? 0.94 : p.share;
  const fit = phone ? p.fitP : p.fit;
  return fit / (share * 2 * half * Math.min(aspect, 1.6));
}

/** Slide the picture so the subject sits beside the copy, not under it. */
function offset(camera, size, p, aspect, rtl) {
  const phone = aspect < 0.9;
  const x = phone ? 0 : -p.sx * size.w * (rtl ? -1 : 1);
  const y = phone ? size.h * p.py : -p.sy * size.h;
  camera.setViewOffset(size.w, size.h, x, y, size.w, size.h);
}
