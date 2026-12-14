// Camera path: a stop for every piece, then a wide shot of the desk.
import * as THREE from 'three';
import { SP } from './world.js';

const STOPS = [
  { c: [-2.0, 4.6, 8.0], l: [0.3, 0.4, 0] },
  { c: [2.2, 5.6, 6.4], l: [0, 0.4, 0] },
  { c: [-1.6, 3.6, 7.0], l: [0, 0.4, 0] },
  { c: [3.2, 4.6, 7.2], l: [-0.2, 0.4, 0] },
  { c: [-2.2, 5.4, 7.6], l: [0, 0.5, 0] },
];
const Z = [0.1, -0.3, 0.2, -0.1, 0.1];
const ss = (f) => f * f * (3 - 2 * f);
const tmpC = new THREE.Vector3();
const tmpL = new THREE.Vector3();
const endC = new THREE.Vector3();
const endL = new THREE.Vector3();

function stopAt(i, dir, k, outC, outL) {
  if (i >= 5) {
    const x = dir * SP * 2;
    const t = Math.min(k, 1.6);
    outL.set(x, 0, 0.4);
    outC.set(x, 17.5 * t, 13 * t);
    return;
  }
  const s = STOPS[i];
  const px = dir * SP * i;
  outL.set(px + s.l[0] * dir, s.l[1], Z[i] + s.l[2]);
  outC.set(px + s.c[0] * dir, s.c[1], Z[i] + s.c[2]);
  outC.sub(outL).multiplyScalar(k).add(outL);
}

// u runs 0..5: 0 is the first piece, 5 the wide shot.
export function poseAt(u, dir, aspect, camera) {
  const k0 = aspect < 0.8 ? 1.55 : aspect < 1.1 ? 1.25 : 1;
  const k = u < 1 && aspect < 0.8 ? k0 + 0.2 * (1 - u) : k0;
  const a = Math.min(Math.floor(u), 4);
  const f = ss(Math.min(1, Math.max(0, u - a)));
  stopAt(a, dir, k, tmpC, tmpL);
  stopAt(a + 1, dir, k, endC, endL);
  tmpC.lerp(endC, f); tmpL.lerp(endL, f);
  tmpC.y += Math.sin(Math.PI * f) * 0.7;
  camera.position.copy(tmpC);
  camera.userData.look = tmpL;
}
