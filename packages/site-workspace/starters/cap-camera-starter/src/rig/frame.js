// Portrait framing from a bounding box, with the void rule: the empty
// band between the copy and the object may never exceed a third of the
// viewport, so a width-bound object does not float in an empty screen.
import { Mesh, Vector3 } from 'three';
import { fitObject, toPx } from '../lib/fit.js';

// Escalation ladder, cheapest first. 1: raise the camera, so a set that
// spreads in depth grows taller. 2: swing the view round, so the long
// axis of the set recedes instead of spanning the width. 3: let the
// object bleed off the sides (a close-up, not a diagram).
export const LADDER = [
  { el: 0, az: 0, bleed: 0 }, { el: 0.25, az: 0, bleed: 0 },
  { el: 0.5, az: 0, bleed: 0 }, { el: 0.5, az: 0.8, bleed: 0 },
  { el: 0.7, az: 1.1, bleed: 0 }, { el: 0.5, az: 0.8, bleed: 0.12 },
  { el: 0.5, az: 0.8, bleed: 0.28 }, { el: 0.7, az: 1.1, bleed: 0.4 },
  { el: 0.7, az: 1.1, bleed: 0.55 },
];

const dirOf = (view, rung) => {
  const az = view.az + Math.sign(view.az || 1) * rung.az;
  return new Vector3(Math.sin(az), Math.sin(view.el + rung.el),
    Math.cos(az)).normalize();
};

// World-space vertices of the subject, thinned: the true silhouette. A
// bounding box over a rotated set is a big diamond that is mostly air,
// so it hides exactly the void this module exists to remove.
export function cloud(objects, stride = 6) {
  const pts = [], v = new Vector3();
  [].concat(objects).forEach((root) => root.traverse((o) => {
    if (!(o instanceof Mesh)) return;
    o.updateWorldMatrix(true, false);
    const a = o.geometry.attributes.position;
    for (let i = 0; i < a.count; i += stride) {
      pts.push(v.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld)
        .clone());
    }
  }));
  return pts;
}

// NDC extent of a point cloud under the camera.
export function ndcOfCloud(camera, pts) {
  camera.updateMatrixWorld(true);
  const r = { x0: 9, x1: -9, y0: 9, y1: -9 }, p = new Vector3();
  for (const q of pts) {
    p.copy(q).project(camera);
    r.x0 = Math.min(r.x0, p.x); r.x1 = Math.max(r.x1, p.x);
    r.y0 = Math.min(r.y0, p.y); r.y1 = Math.max(r.y1, p.y);
  }
  return r;
}

// Measure the two voids in CSS px. top: copy to object. bottom: object
// to the viewport edge. Both are fractions of the viewport height.
export function voids(rectNdc, w, h, copyBottom) {
  const px = toPx(rectNdc, w, h);
  return { top: Math.max(0, px.top - copyBottom) / h,
    bottom: Math.max(0, h - px.bottom) / h, px };
}

// Pan the camera in its own plane so the object top sits `gap` NDC under
// the copy: the free space moves below the object, where the floor is.
function anchorTop(camera, measure, centre, top) {
  const r = measure(camera);
  const fwd = camera.getWorldDirection(new Vector3());
  const depth = centre.clone().sub(camera.position).dot(fwd);
  const up = new Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
  const halfH = Math.tan((camera.fov * Math.PI) / 360) * depth;
  camera.position.addScaledVector(up, (r.y1 - top) * halfH);
  camera.updateMatrixWorld(true);
}

// A frame passes when neither void tops a third and together they stay
// small enough that the object, not the empty space, owns the screen.
const pass = (v, max, total) => v.top <= max && v.bottom <= max
  && v.top + v.bottom <= total;

// Try each rung; accept the first whose voids pass. Returns the pose.
export function frameSubject(camera, subject, centre, view, o) {
  const { w, h, copyBottom, maxVoid = 1 / 3, maxTotal = 0.42 } = o;
  const top = 1 - (2 * (copyBottom + 10)) / h;
  const pts = cloud(subject);
  const measure = (cam) => ndcOfCloud(cam, pts);
  let best = null;
  for (const rung of LADDER) {
    fitObject(camera, null, centre, dirOf(view, rung), {
      margin: 0.03, band: [-0.94, top], measure,
      xband: [-1 - rung.bleed, 1 + rung.bleed] });
    anchorTop(camera, measure, centre, top - 0.02);
    best = { rung, ...voids(measure(camera), w, h, copyBottom) };
    if (pass(best, maxVoid, maxTotal)) break;
  }
  const fwd = new Vector3();
  camera.getWorldDirection(fwd);
  return { pos: camera.position.clone(), aim: camera.position.clone()
    .addScaledVector(fwd, 10), fov: camera.fov, ...best,
  ok: pass(best, maxVoid, maxTotal) };
}
