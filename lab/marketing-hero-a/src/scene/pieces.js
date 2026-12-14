// The five content pieces, as thin physical objects on the desk.
import * as THREE from 'three';
import { RoundedBoxGeometry } from
  'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { SP } from './world.js';
import * as F from './faces.js';
import { addSatellites } from './satellites.js';

const tex = (cv, aniso) => {
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso;
  return t;
};

const SPECS = [
  { id: 'post', w: 3.0, h: 3.6, th: 0.06, glass: false, z: 0.1, yaw: 0.1,
    fly: [-3, 7, -4, 1.2, 2.4, 0.7], mark: [0.9, -0.2], dark: false,
    mdark: true },
  { id: 'ad', w: 4.4, h: 2.5, th: 0.16, glass: true, z: -0.3, yaw: -0.08,
    fly: [4, 8, 3, -1.6, 2.0, -0.9], mark: [1.3, 0.55], dark: true },
  { id: 'search', w: 4.2, h: 2.7, th: 0.06, glass: false, z: 0.2, yaw: 0.06,
    fly: [0, 9, -5, 1.8, -2.2, 1.0], mark: [1.2, 0.5], dark: false },
  { id: 'card', w: 3.4, h: 2.0, th: 0.08, glass: false, z: -0.1, yaw: -0.12,
    fly: [-4, 7.5, 2, -1.1, 2.6, 0.8], mark: [0.9, 0.5], dark: true },
  { id: 'web', w: 5.0, h: 3.1, th: 0.14, glass: true, z: 0.1, yaw: 0.05,
    fly: [3, 9, -3, 1.4, 1.8, -0.6], mark: [1.5, 0.7], dark: true },
];

function slabMaterial(s, tier) {
  if (!s.glass) {
    return new THREE.MeshStandardMaterial({
      color: s.dark ? 0x141b24 : 0xf4f6f8, roughness: 0.8 });
  }
  if (tier === 'high') {
    return new THREE.MeshPhysicalMaterial({
      color: 0x0f1a1a, transmission: 0.82, thickness: 0.5, roughness: 0.06,
      ior: 1.5, metalness: 0, clearcoat: 1, attenuationColor:
      new THREE.Color(0x0b6b57), attenuationDistance: 0.9,
    });
  }
  return new THREE.MeshStandardMaterial({
    color: 0x0f1a1a, roughness: 0.12, metalness: 0.55 });
}

function faceMesh(cv, s, aniso) {
  const mat = new THREE.MeshBasicMaterial({
    map: tex(cv, aniso), toneMapped: !s.glass });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(s.w - 0.04, s.h - 0.04),
    mat);
  m.rotation.x = -Math.PI / 2;
  m.position.y = s.th / 2 + 0.004;
  return m;
}

function glowTexture() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 128;
  const g = cv.getContext('2d');
  const r = g.createRadialGradient(64, 64, 8, 64, 64, 64);
  r.addColorStop(0, 'rgba(79,191,163,.9)');
  r.addColorStop(1, 'rgba(79,191,163,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(cv);
}

function buildPiece(s, i, face, tier, dir, rtl, label, aniso, shared) {
  const grp = new THREE.Group();
  const slab = new THREE.Mesh(
    new RoundedBoxGeometry(s.w, s.th, s.h, 3, Math.min(0.05, s.th / 2)),
    slabMaterial(s, tier));
  slab.castShadow = true; slab.receiveShadow = true;
  grp.add(slab, faceMesh(face, s, aniso));
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(s.w * 1.7, s.h * 1.7),
    new THREE.MeshBasicMaterial({ map: shared.glow, transparent: true,
      opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false,
      toneMapped: false }));
  glow.rotation.x = -Math.PI / 2; glow.position.y = -s.th / 2 + 0.01;
  grp.add(glow);
  const mark = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 1.35),
    new THREE.MeshBasicMaterial({ map: tex(
      F.markFace(label, rtl, s.dark || s.mdark), aniso),
    transparent: true, opacity: 0, toneMapped: false,
    depthWrite: false }));
  mark.rotation.set(-Math.PI / 2, 0, 0);
  const mp = new THREE.Vector3(dir * s.mark[0] * 0.6,
    s.th / 2 + 0.012, s.mark[1]);
  mark.position.copy(mp); mark.rotation.z = -0.22 * dir; mark.visible = false;
  grp.add(mark);
  const rest = new THREE.Vector3(dir * SP * i, s.th / 2 + 0.002, s.z);
  const p = { s, grp, mark, glow, rest, markLocal: mp,
    st: { fly: 1, mark: 0, appr: 0, dip: 0, gx: 0 }, i };
  p.yaw = s.yaw * dir;
  return p;
}

// Where each piece rests when all five gather for the finale.
const GATHER = {
  wide: [[-4.8, -2.4], [0, -2.8], [4.8, -2.4], [-2.6, 2.0], [2.8, 2.2]],
  tall: [[0, -6.2], [0, -3.1], [0, 0], [0, 3], [0, 6.2]],
};
export const gatherFor = (aspect) => (aspect < 0.9 ? GATHER.tall
  : GATHER.wide);

export function applyPiece(p, dir, layout, cx) {
  const { st, s, rest } = p;
  const [fx, fy, fz, rx, ry, rz] = s.fly;
  const f = st.fly;
  const g = st.gx; const [gx, gz] = layout[p.i];
  const x = rest.x + (cx + gx * dir - rest.x) * g;
  const z = rest.z + (gz - rest.z) * g;
  p.grp.position.set(x + f * fx * dir, rest.y + f * fy + st.dip,
    z + f * fz);
  p.grp.rotation.set(f * rx, p.yaw * (1 - g) + f * ry * dir, f * rz);
  p.grp.visible = f < 0.995;
  if (p.sat) p.sat.scale.setScalar(1 - 0.38 * g);
  const m = st.mark;
  p.mark.visible = m > 0.001;
  p.mark.scale.setScalar(1.45 - 0.45 * m);
  p.mark.material.opacity = Math.min(1, m * 2.2);
  p.glow.material.opacity = st.appr * 0.5;
}

export function buildPieces(world, cfg, tier, dir, rtl, aniso) {
  const t = cfg.tex;
  const faces = [F.postFace(t, rtl), F.adFace(t, rtl),
    F.searchFace(t, rtl), F.cardFace(t, rtl), F.webFace(t, rtl)];
  const shared = { glow: glowTexture() };
  const pieces = SPECS.map((s, i) => buildPiece(s, i, faces[i], tier, dir,
    rtl, cfg.stamp, aniso, shared));
  pieces.forEach((p) => {
    world.scene.add(p.grp); applyPiece(p, dir, gatherFor(1.6), 0);
  });
  extras(world, pieces[3], dir, aniso, shared);
  pieces.forEach((p) => addSatellites(p, dir, t, rtl, aniso));
  pieces.forEach((p) => addLabel(p, t, rtl, dir, aniso));
  return pieces;
}

// The second business card and the company stamp imprint.
function extras(world, p, dir, aniso) {
  const card2 = new THREE.Mesh(
    new RoundedBoxGeometry(p.s.w * 0.9, 0.06, p.s.h * 0.9, 3, 0.03),
    new THREE.MeshStandardMaterial({ color: 0xf4f6f8, roughness: 0.8 }));
  card2.position.set(dir * 0.5, -0.012, -0.45); card2.rotation.y = 0.28 * dir;
  card2.castShadow = true; card2.receiveShadow = true;
  p.grp.add(card2);
  const imp = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.7),
    new THREE.MeshBasicMaterial({ map: tex(F.stampImprint(), aniso),
      transparent: true, opacity: 0.55, depthWrite: false }));
  imp.rotation.x = -Math.PI / 2;
  imp.position.set(dir * -2.4, -p.s.th / 2 + 0.01, 1.2);
  p.grp.add(imp);
  p.imprint = imp;
}

// A paper note in front of each piece: what it is and what it costs.
function addLabel(p, t, rtl, dir, aniso) {
  const w = 2.5; const h = 1.06;
  const g = new THREE.Group();
  const slab = new THREE.Mesh(new RoundedBoxGeometry(w, 0.03, h, 2, 0.012),
    new THREE.MeshStandardMaterial({ color: 0xf4f6f8, roughness: 0.85 }));
  slab.castShadow = true; slab.receiveShadow = true;
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.02, h - 0.02),
    new THREE.MeshBasicMaterial({ map: tex(F.labelFace(t.tags[p.i], t.ex,
      rtl), aniso), toneMapped: false }));
  face.rotation.x = -Math.PI / 2; face.position.y = 0.018;
  g.add(slab, face);
  g.position.set(-dir * p.s.w * 0.12, -p.rest.y + 0.018,
    p.s.h / 2 + 0.95);
  g.rotation.y = dir * 0.06;
  p.grp.add(g);
}
