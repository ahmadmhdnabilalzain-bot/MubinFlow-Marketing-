// Procedural objects, one builder per `form` in the sector data. No
// model files: the whole world is a few kilobytes of code. Each builder
// returns { group, tick(t, focus) }. Local +z faces away from the ring
// centre, towards the visitor.
import {
  BoxGeometry, ConeGeometry, CylinderGeometry, EdgesGeometry, ExtrudeGeometry,
  Group, LineSegments, Mesh, Shape, SphereGeometry, TorusGeometry,
} from 'three';

function part(g, geo, mat, edge, x, y, z) {
  const w = new Group();
  w.position.set(x, y, z);
  w.add(new Mesh(geo, mat));
  if (edge) w.add(new LineSegments(new EdgesGeometry(geo, 28), edge));
  g.add(w);
  return w;
}

const box = (w, h, d) => new BoxGeometry(w, h, d);
const cyl = (a, b, h, n = 20) => new CylinderGeometry(a, b, h, n);

function tiers(g, M) {
  const dims = [[2.7, 1.9], [2.3, 1.6], [1.9, 1.3], [1.5, 1.0]];
  const slabs = dims.map(([w, d], i) => {
    const s = part(g, box(w, 0.4, d), M.body, M.edge, 0, 0.2 + i * 0.6, 0);
    s.rotation.y = i * 0.1;
    return s;
  });
  const ring = part(g, new TorusGeometry(0.62, 0.035, 8, 48), M.accent,
    null, 0, 3.35, 0);
  const hex = part(g, cyl(0.42, 0.42, 0.06, 6), M.accent, null, 0, 3.35, 0);
  hex.rotation.x = Math.PI / 2;
  return (t, f) => {
    slabs.forEach((s, i) => { s.position.y = 0.2 + i * (0.6 + f * 0.07); });
    ring.rotation.set(Math.PI / 2 + Math.sin(t) * 0.25, t * 0.8, 0);
    ring.position.y = 3.35 + f * 0.5;
    hex.position.y = ring.position.y;
    hex.rotation.z = t * 0.6;
  };
}

function arcs(g, M) {
  part(g, box(1.9, 0.3, 1.9), M.body, M.edge, 0, 0.15, 0);
  part(g, cyl(0.07, 0.13, 3.3), M.body, M.edge, 0, 1.95, 0);
  const tip = part(g, new SphereGeometry(0.14, 16, 12), M.accent, null,
    0, 3.65, 0);
  const waves = [0.55, 0.95, 1.38].map((r) =>
    part(g, new TorusGeometry(r, 0.04, 8, 64, Math.PI), M.accent, null,
      0, 3.1, 0));
  return (t, f) => {
    waves.forEach((w, i) => {
      w.scale.setScalar(1 + Math.sin(t * 2.2 - i * 0.9) * 0.07 * (1 + f));
      w.rotation.z = Math.sin(t * 0.5 + i) * 0.06;
    });
    tip.scale.setScalar(1 + f * 0.6 + Math.sin(t * 4) * 0.12);
  };
}

function frame(g, M) {
  [0.9, 1.8, 2.7].forEach((y, i) => {
    part(g, box(2.5 - i * 0.25, 0.1, 1.8 - i * 0.15), M.body, M.edge,
      0.15, y, 0);
  });
  [[-1, -0.7], [1.3, -0.7], [-1, 0.7], [1.3, 0.7]].forEach(([x, z]) => {
    part(g, box(0.1, 2.7, 0.1), M.body, M.edge, x - 0.1, 1.35, z);
  });
  part(g, box(0.14, 4.3, 0.14), M.accent, M.edge, -1.4, 2.15, 0);
  const jib = new Group();
  jib.position.set(-1.4, 4.2, 0);
  part(jib, box(3.4, 0.1, 0.12), M.accent, M.edge, 1.3, 0, 0);
  part(jib, box(0.5, 0.3, 0.3), M.body, M.edge, -0.55, -0.1, 0);
  const hook = part(jib, box(0.16, 0.16, 0.16), M.accent, null, 2.4, -0.7, 0);
  g.add(jib);
  return (t, f) => {
    jib.rotation.y = Math.sin(t * 0.35) * 0.9;
    hook.position.y = -0.7 - (Math.sin(t * 0.9) * 0.3 + f * 0.4);
  };
}

function columns(g, M) {
  part(g, box(3.2, 0.2, 1.4), M.body, M.edge, 0, 0.1, 0);
  const cols = [-1.2, -0.6, 0, 0.6, 1.2].map((x) =>
    part(g, cyl(0.17, 0.19, 2.2, 16), M.body, null, x, 1.3, 0));
  part(g, box(3.2, 0.28, 1.4), M.body, M.edge, 0, 2.54, 0);
  const s = new Shape();
  s.moveTo(-1.6, 0); s.lineTo(1.6, 0); s.lineTo(0, 0.75); s.closePath();
  const geo = new ExtrudeGeometry(s, { depth: 1.2, bevelEnabled: false });
  geo.translate(0, 0, -0.6);
  const top = part(g, geo, M.accent, M.edge, 0, 2.68, 0);
  return (t, f) => {
    cols.forEach((c, i) => { c.scale.y = 1 + Math.sin(t + i) * 0.01 * f; });
    top.position.y = 2.68 + f * 0.25;
  };
}

function stage(g, M) {
  part(g, box(3.4, 0.2, 1.9), M.body, M.edge, 0, 0.1, 0);
  part(g, box(0.2, 2.2, 0.2), M.body, M.edge, -1.4, 1.3, 0);
  part(g, box(0.2, 2.2, 0.2), M.body, M.edge, 1.4, 1.3, 0);
  part(g, new TorusGeometry(1.4, 0.06, 8, 48, Math.PI), M.accent, null,
    0, 2.4, 0);
  part(g, box(2.8, 0.08, 0.1), M.body, M.edge, 0, 2.35, 0);
  const lamps = [-0.9, 0, 0.9].map((x) => {
    const l = new Group();
    l.position.set(x, 2.25, 0);
    part(l, new ConeGeometry(0.17, 0.4, 12), M.accent, null, 0, -0.2, 0)
      .rotation.x = Math.PI;
    part(l, new ConeGeometry(0.55, 2.0, 18, 1, true), M.glass, null,
      0, -1.4, 0);
    g.add(l);
    return l;
  });
  return (t, f) => {
    lamps.forEach((l, i) => {
      l.rotation.z = Math.sin(t * 0.9 + i * 1.6) * (0.18 + f * 0.25);
      l.rotation.x = Math.cos(t * 0.7 + i) * 0.12;
    });
  };
}

function dome(g, M) {
  part(g, cyl(1.55, 1.55, 0.14, 40), M.body, M.edge, 0, 0.07, 0);
  const cloche = part(g, new SphereGeometry(1.1, 36, 18, 0, Math.PI * 2, 0,
    Math.PI / 2), M.body, null, 0, 0.14, 0);
  const knob = part(g, new SphereGeometry(0.13, 12, 10), M.accent, null,
    0, 1.3, 0);
  [0.8, 2.4, 3.9, 5.5].forEach((a) => {
    part(g, cyl(0.24, 0.24, 0.34, 14), M.body, M.edge,
      Math.cos(a) * 1.95, 0.17, Math.sin(a) * 1.95);
  });
  return (t, f) => {
    const lift = f * 0.5 + Math.sin(t * 0.8) * 0.03;
    cloche.position.y = 0.14 + lift;
    knob.position.y = 1.3 + lift;
    cloche.rotation.y = t * 0.2;
  };
}

const BUILDERS = { tiers, arcs, frame, columns, stage, dome };

export function buildForm(form, mats) {
  const group = new Group();
  const tick = (BUILDERS[form] || tiers)(group, mats);
  return { group, tick };
}
