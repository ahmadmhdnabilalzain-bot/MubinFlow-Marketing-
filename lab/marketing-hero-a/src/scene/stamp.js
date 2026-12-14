// The approve press, the shock ring and the flash that follow its hit.
import * as THREE from 'three';

export const STAMP_SCALE = 1.3;
export const HOVER = 1.7;
export const HOVER_Z = -1.5; // idle press waits behind the piece

function metal(color, r, m) {
  return new THREE.MeshStandardMaterial({ color, roughness: r,
    metalness: m });
}

export function buildStamp(scene) {
  const g = new THREE.Group();
  const parts = [
    [new THREE.CylinderGeometry(0.5, 0.5, 0.12, 40), metal(0x0b6b57, .9, 0),
      0.06],
    [new THREE.CylinderGeometry(0.44, 0.5, 0.26, 40), metal(0x0b0f14, .35, .6),
      0.25],
    [new THREE.CylinderGeometry(0.15, 0.19, 0.5, 28), metal(0xa4afbb, .5, 0),
      0.63],
    [new THREE.SphereGeometry(0.34, 32, 20), metal(0xa4afbb, .42, 0), 0.98],
  ];
  parts.forEach(([geo, mat, y]) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.y = y; m.castShadow = true; g.add(m);
  });
  g.children[3].scale.y = 0.62;
  g.scale.setScalar(STAMP_SCALE);
  scene.add(g);
  return g;
}

export function buildShock(scene) {
  const m = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 72),
    new THREE.MeshBasicMaterial({ color: 0x4fbfa3, transparent: true,
      opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false,
      toneMapped: false, side: THREE.DoubleSide }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.02; m.visible = false;
  scene.add(m);
  return m;
}

export function applyShock(shock, v, flash) {
  shock.visible = v.t > 0 && v.t < 1;
  shock.scale.setScalar(0.6 + v.t * 4.4);
  shock.material.opacity = (1 - v.t) * 0.95;
  flash.intensity = v.flash * 220;
}
