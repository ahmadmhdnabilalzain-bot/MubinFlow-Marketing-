// A self-made charging case and two pods: no third-party model.
import {
  CircleGeometry, Color, CylinderGeometry, Group, LatheGeometry, Mesh,
  MeshPhysicalMaterial, MeshStandardMaterial, Vector2,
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

// A flat glowing band: a lathe over a thin rectangle, off the axis.
function band(inner, outer, h) {
  const p = [[inner, 0], [outer, 0], [outer, h], [inner, h], [inner, 0]];
  return new LatheGeometry(p.map(([x, y]) => new Vector2(x, y)), 64);
}

function makePod(m, side) {
  const g = new Group();
  const head = new Mesh(new RoundedBoxGeometry(0.62, 0.56, 0.64, 6, 0.2),
    m.shell);
  const stem = new Mesh(new RoundedBoxGeometry(0.2, 0.74, 0.2, 5, 0.09),
    m.shell);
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
  const core = new Mesh(band(0.46, 0.64, 0.06), m.glow);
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
  const led = new Mesh(new RoundedBoxGeometry(0.28, 0.06, 0.04, 3, 0.018),
    m.glow);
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
