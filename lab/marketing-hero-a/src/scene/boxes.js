// Screen-space boxes of every solid mesh, for overlap checks.
import * as THREE from 'three';

const v = new THREE.Vector3();

function meshRect(m, camera, w, h) {
  const bb = m.geometry.boundingBox || (m.geometry.computeBoundingBox(),
    m.geometry.boundingBox);
  let x0 = 1e9; let y0 = 1e9; let x1 = -1e9; let y1 = -1e9;
  for (let i = 0; i < 8; i++) {
    v.set(i & 1 ? bb.max.x : bb.min.x, i & 2 ? bb.max.y : bb.min.y,
      i & 4 ? bb.max.z : bb.min.z).applyMatrix4(m.matrixWorld)
      .project(camera);
    const x = (v.x + 1) / 2 * w; const y = (1 - v.y) / 2 * h;
    x0 = Math.min(x0, x); x1 = Math.max(x1, x);
    y0 = Math.min(y0, y); y1 = Math.max(y1, y);
  }
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}

export function boxes(pieces, stamp, camera, w, h) {
  camera.updateMatrixWorld();
  const out = [];
  const add = (root, name) => root.traverseVisible((m) => {
    const solid = m.isMesh && !(m.material.blending === THREE.AdditiveBlending)
      && !(m.material.transparent && m.material.opacity < 0.3);
    if (solid) out.push({ name, ...meshRect(m, camera, w, h) });
  });
  pieces.forEach((p) => { p.grp.updateMatrixWorld(true);
    if (p.grp.visible) add(p.grp, `piece${p.i}`); });
  stamp.updateMatrixWorld(true);
  add(stamp, 'stamp');
  return out;
}
