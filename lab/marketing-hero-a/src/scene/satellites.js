// Work samples beside each piece: carousel, chat, answer, letter, phone.
import * as THREE from 'three';
import { RoundedBoxGeometry } from
  'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import * as F from './faces2.js';

// x is mirrored by dir; lean 0 lies flat, 1.2 stands up leaning back.
const SPEC = [
  [{ f: 'slide1', w: 2.5, h: 3.0, x: 2.4, z: -1.1, ry: 0.3, lean: 0 },
    { f: 'slide2', w: 2.5, h: 3.0, x: 3.6, z: -0.3, ry: 0.5, lean: 0 }],
  [{ f: 'chat', w: 1.4, h: 2.8, x: -3.1, z: 0.2, ry: 0.3, lean: 1.15,
    glass: true }],
  [{ f: 'answer', w: 2.8, h: 1.9, x: -0.4, z: -2.1, ry: 0.1, lean: 1.2,
    glass: true }],
  [{ f: 'letter', w: 1.9, h: 2.7, x: -3.3, z: -0.4, ry: 0.35, lean: 0 }],
  [{ f: 'phone', w: 1.4, h: 2.8, x: 3.5, z: 0.9, ry: -0.3, lean: 1.15,
    glass: true }],
];

function makeFace(name, t, rtl) {
  if (name === 'slide1') return F.slideFace(t, rtl, 2);
  if (name === 'slide2') return F.slideFace(t, rtl, 3);
  if (name === 'chat') return F.chatFace(t, rtl);
  if (name === 'letter') return F.letterFace(t, rtl);
  if (name === 'answer') return F.answerFace(t, rtl);
  return F.mobileWebFace(t, rtl);
}

export function addSatellites(p, dir, t, rtl, aniso) {
  const sat = new THREE.Group();
  SPEC[p.i].forEach((s, k) => {
    const th = s.glass ? 0.1 : 0.04;
    const slab = new THREE.Mesh(
      new RoundedBoxGeometry(s.w, th, s.h, 2, Math.min(0.04, th / 2)),
      new THREE.MeshStandardMaterial(s.glass
        ? { color: 0x0f1a1a, roughness: 0.15, metalness: 0.5 }
        : { color: 0xf4f6f8, roughness: 0.8 }));
    const tx = new THREE.CanvasTexture(makeFace(s.f, t, rtl));
    tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = aniso;
    const face = new THREE.Mesh(new THREE.PlaneGeometry(s.w - 0.04,
      s.h - 0.04), new THREE.MeshBasicMaterial({ map: tx,
      toneMapped: false }));
    face.rotation.x = -Math.PI / 2; face.position.y = th / 2 + 0.004;
    slab.castShadow = true; slab.receiveShadow = true;
    const g = new THREE.Group();
    g.add(slab, face);
    g.rotation.set(s.lean, dir * s.ry, 0, 'YXZ');
    const up = s.lean ? (s.h / 2) * Math.sin(s.lean) + 0.03
      : 0.02 + k * 0.035;
    g.position.set(dir * s.x, up - p.rest.y, s.z);
    if (s.lean) g.position.z -= (s.h / 2) * Math.cos(s.lean) * 0 + 0;
    sat.add(g);
  });
  p.grp.add(sat);
  p.sat = sat;
}
