// Frame an object from its bounding box so it is never cropped and never
// sits under text. `band` is the free NDC strip [yLow, yHigh] for the
// object (portrait: the top part; text owns the rest). Margins are NDC.
import { Box3, Vector3 } from 'three';

const corners = (box) => {
  const { min: a, max: b } = box, out = [];
  for (const x of [a.x, b.x]) for (const y of [a.y, b.y]) {
    for (const z of [a.z, b.z]) out.push(new Vector3(x, y, z));
  }
  return out;
};

// Projected extent of the box in NDC: { x0, x1, y0, y1 }.
export function ndcRect(camera, object) {
  camera.updateMatrixWorld(true);
  const box = new Box3();
  [].concat(object).forEach((o) => box.expandByObject(o));
  const r = { x0: 9, x1: -9, y0: 9, y1: -9 };
  for (const c of corners(box)) {
    c.project(camera);
    r.x0 = Math.min(r.x0, c.x); r.x1 = Math.max(r.x1, c.x);
    r.y0 = Math.min(r.y0, c.y); r.y1 = Math.max(r.y1, c.y);
  }
  return r;
}

const fits = (r, m, band, xb) => r.x0 >= xb[0] + m && r.x1 <= xb[1] - m
  && r.y0 >= band[0] + m && r.y1 <= band[1] - m;

export function fitObject(camera, object, target, dir, opts = {}) {
  const { margin = 0.06, band = [-1, 1], xband = [-1, 1] } = opts;
  const measure = opts.measure || ndcRect;
  const look = target.clone();
  const place = (d) => {
    camera.position.copy(look).addScaledVector(dir, d);
    camera.lookAt(look);
  };
  for (let pass = 0; pass < 4; pass++) {
    let lo = 1, hi = 80;
    for (let i = 0; i < 24; i++) {
      const mid = (lo + hi) / 2;
      place(mid);
      const ok = fits(measure(camera, object), margin, band, xband);
      if (ok) hi = mid; else lo = mid;
    }
    place(hi);
    // Pan so the object centre lands in the middle of the free band.
    const r = measure(camera, object), d = hi;
    const halfH = Math.tan((camera.fov * Math.PI) / 360) * d;
    const dx = ((r.x0 + r.x1) / 2 - (xband[0] + xband[1]) / 2)
      * halfH * camera.aspect;
    const dy = ((r.y0 + r.y1) / 2 - (band[0] + band[1]) / 2) * halfH;
    const right = new Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
    const up = new Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
    look.addScaledVector(right, dx).addScaledVector(up, dy);
  }
  return measure(camera, object);
}

// Pixel rect of an NDC rect inside a canvas box.
export function toPx(r, w, h) {
  return { left: ((r.x0 + 1) / 2) * w, right: ((r.x1 + 1) / 2) * w,
    top: ((1 - r.y1) / 2) * h, bottom: ((1 - r.y0) / 2) * h };
}

// Fit `object` into the free band under the .copy block, so text never
// sits over or under a 3D object. Call on load and on resize.
export function fitBelowCopy(camera, object, target, dir, opts = {}) {
  const copy = document.querySelector('.copy').getBoundingClientRect();
  const top = 1 - (2 * (copy.bottom + 12)) / innerHeight;
  return fitObject(camera, object, target, dir,
    { margin: 0.02, ...opts, band: [-0.92, top] });
}
