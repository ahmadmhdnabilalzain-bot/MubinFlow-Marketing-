// A self-made charging case and two pods: no third-party model.
import {
  CapsuleGeometry, CircleGeometry, Color, CylinderGeometry, Group, Mesh,
  MeshPhysicalMaterial, MeshStandardMaterial, SphereGeometry,
  TorusGeometry,
} from 'three';
import { RoundedBoxGeometry } from '@add/geometries/RoundedBoxGeometry.js';

export const W = 2.3, D = 1.3, BASE = 0.6, UPPER = 0.42, LID = 0.5;

function materials() {
  const shell = new MeshPhysicalMaterial({
    color: '#f4f4f2', roughness: 0.34, clearcoat: 0.6,
    clearcoatRoughness: 0.22 });
  const dark = new MeshStandardMaterial({ color: '#17181c', roughness: 0.55 });
  const glow = new MeshStandardMaterial({ color: '#0f2a2c',
    emissive: new Color('#35e0c8'), emissiveIntensity: 2.2 });
  const metal = new MeshStandardMaterial({ color: '#c9ccd2', metalness: 1,
    roughness: 0.3 });
  return { shell, dark, glow, metal };
}

function box(w, h, d, r, mat) {
  const m = new Mesh(new RoundedBoxGeometry(w, h, d, 5, r), mat);
  m.castShadow = m.receiveShadow = true;
  return m;
}

function makePod(m, side) {
  const g = new Group();
  const head = new Mesh(new SphereGeometry(0.34, 48, 32), m.shell);
  head.scale.set(1, 0.92, 1.05);
  const stem = new Mesh(new CapsuleGeometry(0.1, 0.62, 12, 24), m.shell);
  stem.position.set(0, -0.48, 0.08);
  const tip = new Mesh(new CylinderGeometry(0.1, 0.1, 0.05, 24), m.metal);
  tip.position.set(0, -0.86, 0.08);
  tip.rotation.y = side;
  [head, stem].forEach((x) => { x.castShadow = true; });
  g.add(head, stem, tip);
  return g;
}

export function buildProduct() {
  const m = materials();
  const root = new Group();
  const base = box(W, BASE, D, 0.1, m.shell);
  const upper = box(W, UPPER, D, 0.1, m.shell);
  const body = box(W, BASE + UPPER, D, 0.1, m.shell);
  const core = new Mesh(new TorusGeometry(0.55, 0.09, 24, 64), m.glow);
  core.rotation.x = Math.PI / 2;
  const hinge = new Group();
  const lid = box(W, LID, D, 0.12, m.shell);
  lid.position.set(0, LID / 2, D / 2);
  hinge.add(lid);
  const pods = [-1, 1].map((s) => makePod(m, s));
  const wells = [-1, 1].map((s) => {
    const w = new Mesh(new CircleGeometry(0.26, 40), m.dark);
    w.rotation.x = -Math.PI / 2;
    w.userData.side = s;
    return w;
  });
  const led = new Mesh(new CapsuleGeometry(0.03, 0.22, 6, 12), m.glow);
  led.rotation.z = Math.PI / 2;
  led.position.set(0, BASE * 0.5, D / 2 + 0.002);
  base.add(led);
  led.position.set(0, 0, D / 2 + 0.002);
  root.add(body, base, upper, core, hinge, ...pods, ...wells);
  return { root, body, base, upper, core, hinge, pods, wells, m };
}

// Place every part for one pose (from pose.js).
export function applyPose(p, o) {
  const top = BASE + UPPER;
  const lift = p.explode * 1.05;
  o.base.position.y = BASE / 2 - p.explode * 0.25;
  o.upper.position.y = BASE + UPPER / 2 + lift;
  o.core.position.y = BASE + 0.02 + p.explode * 0.38;
  o.hinge.position.set(0, top + lift, -D / 2);
  o.hinge.rotation.x = -p.lid;
  o.pods.forEach((pod, i) => {
    const s = i ? 1 : -1;
    pod.position.set(s * (0.52 + p.spread * 0.42),
      top + lift + 0.12 + p.rise * 1.15, 0.05 + p.spread * 0.15);
    pod.rotation.z = -s * p.spread * 0.22;
    pod.rotation.y = s * p.spread * 0.5;
  });
  o.wells.forEach((w) => {
    w.position.set(w.userData.side * 0.52, top + lift + 0.004, 0.05);
  });
  const split = p.explode > 0.001;
  o.core.visible = o.base.visible = o.upper.visible = split;
  o.body.visible = !split;
  o.body.position.y = (BASE + UPPER) / 2;
}
