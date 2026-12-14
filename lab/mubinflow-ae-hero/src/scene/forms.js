// Procedural objects, one builder per `form` in the sector data. No
// model files: the whole world is a few kilobytes of code. Each builder
// returns { group, tick(t, focus) }. Local +z faces away from the ring
// centre, towards the visitor.
import {
  BoxGeometry, ConeGeometry, CylinderGeometry, EdgesGeometry,
  ExtrudeGeometry, LineBasicMaterial,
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

function shieldShape(k = 1) {
  const s = new Shape();
  s.moveTo(0, 2.1 * k);
  s.quadraticCurveTo(0.55 * k, 1.78 * k, 1.2 * k, 1.72 * k);
  s.lineTo(1.2 * k, 0.95 * k);
  s.quadraticCurveTo(1.2 * k, 0.25 * k, 0, -0.2 * k);
  s.quadraticCurveTo(-1.2 * k, 0.25 * k, -1.2 * k, 0.95 * k);
  s.lineTo(-1.2 * k, 1.72 * k);
  s.quadraticCurveTo(-0.55 * k, 1.78 * k, 0, 2.1 * k);
  return s;
}

function checkShape() {
  const t = new Shape();
  t.moveTo(-0.55, 0.95); t.lineTo(-0.35, 0.75); t.lineTo(-0.1, 1.0);
  t.lineTo(0.5, 1.55); t.lineTo(0.68, 1.37); t.lineTo(-0.1, 0.62);
  t.closePath();
  return t;
}

// Insurance: a gold shield with a check, in front of fanned policy sheets.
function shield(g, M) {
  part(g, cyl(1.5, 1.7, 0.24, 48), M.body, M.edge, 0, 0.12, 0);
  const sh = new Group();
  sh.position.set(0, 0.55, 0);
  const big = new ExtrudeGeometry(shieldShape(), { depth: 0.3,
    bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.07,
    bevelSegments: 3, curveSegments: 14 });
  big.translate(0, 0, -0.15);
  sh.add(new Mesh(big, M.accent));
  const inner = new ExtrudeGeometry(shieldShape(0.8), { depth: 0.05,
    bevelEnabled: false, curveSegments: 14 });
  inner.translate(0, 0.19, 0.31);
  sh.add(new Mesh(inner, M.body));
  const tk = new ExtrudeGeometry(checkShape(), { depth: 0.06,
    bevelEnabled: false });
  tk.translate(0, 0, 0.36);
  sh.add(new Mesh(tk, M.accent));
  g.add(sh);
  const sheets = [0, 1, 2].map((i) => {
    const w = new Group();
    w.position.set(0, 0.55 + 1.15, -0.35 - i * 0.16);
    w.add(new Mesh(box(1.7, 2.2, 0.04), M.body));
    w.add(new LineSegments(new EdgesGeometry(box(1.7, 2.2, 0.04)),
      M.edge || new LineBasicMaterial({ visible: false })));
    g.add(w);
    return w;
  });
  return (t, f) => {
    sh.rotation.y = Math.sin(t * 0.6) * 0.35;
    sh.position.y = 0.55 + Math.sin(t * 0.9) * 0.06 + f * 0.1;
    sheets.forEach((w, i) => {
      const a = (i - 1) * (0.1 + f * 0.32);
      w.rotation.z = -a;
      w.position.x = (i - 1) * (0.2 + f * 0.8);
    });
  };
}

function arcs(g, M) {
  part(g, box(1.9, 0.3, 1.9), M.body, M.edge, 0, 0.15, 0);
  part(g, cyl(0.07, 0.13, 3.3), M.accent, null, 0, 1.95, 0);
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
  part(g, box(0.14, 4.3, 0.14), M.accent, null, -1.4, 2.15, 0);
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
  const top = part(g, geo, M.accent, null, 0, 2.68, 0);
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
    Math.PI / 2), M.accent, null, 0, 0.14, 0);
  const knob = part(g, new SphereGeometry(0.13, 12, 10), M.accent, null,
    0, 1.3, 0);
  [0.8, 2.4, 3.9, 5.5].forEach((a) => {
    part(g, cyl(0.24, 0.24, 0.34, 14), M.accent, M.edge,
      Math.cos(a) * 1.95, 0.17, Math.sin(a) * 1.95);
  });
  return (t, f) => {
    const lift = f * 0.5 + Math.sin(t * 0.8) * 0.03;
    cloche.position.y = 0.14 + lift;
    knob.position.y = 1.3 + lift;
    cloche.rotation.y = t * 0.2;
  };
}

function gearGeo(r) {
  const s = new Shape();
  const n = 10;
  for (let i = 0; i < n * 2; i += 1) {
    const a = (i / (n * 2)) * Math.PI * 2;
    const rr = i % 2 ? r : r * 1.28;
    const x = Math.cos(a) * rr;
    const y = Math.sin(a) * rr;
    if (i) s.lineTo(x, y); else s.moveTo(x, y);
  }
  s.closePath();
  const hole = new Shape();
  hole.absarc(0, 0, r * 0.4, 0, Math.PI * 2, true);
  s.holes.push(hole);
  const g = new ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: false });
  g.translate(0, 0, -0.08);
  return g;
}

// Facilities: a service building with a gear and a wrench beside it.
function building(g, M) {
  part(g, box(3.0, 0.2, 2.0), M.body, M.edge, 0, 0.1, 0);
  part(g, box(2.0, 3.0, 1.5), M.body, M.edge, -0.3, 1.7, 0);
  for (let r = 0; r < 4; r += 1) {
    for (let c = 0; c < 3; c += 1) {
      part(g, box(0.34, 0.22, 0.03), M.accent, null,
        -0.88 + c * 0.58, 0.75 + r * 0.62, 0.77);
    }
  }
  const gear = new Group();
  gear.position.set(1.35, 2.5, 0.2);
  gear.add(new Mesh(gearGeo(0.5), M.accent));
  g.add(gear);
  const wrench = part(g, box(0.1, 1.5, 0.1), M.accent, null, 1.35, 1.1, 0.3);
  part(wrench, new TorusGeometry(0.16, 0.05, 6, 16, Math.PI * 1.5),
    M.accent, null, 0, 0.78, 0);
  return (t, f) => {
    gear.rotation.z = t * (0.5 + f * 1.5);
    wrench.rotation.z = Math.sin(t * 1.2) * (0.12 + f * 0.25);
  };
}

// Factories: sawtooth halls, a chimney and a conveyor with moving crates.
function factory(g, M) {
  part(g, box(3.2, 0.2, 2.2), M.body, M.edge, 0, 0.1, 0);
  part(g, box(3.0, 1.3, 1.5), M.body, M.edge, -0.1, 0.85, -0.1);
  const tri = new Shape();
  tri.moveTo(0, 0); tri.lineTo(0.95, 0); tri.lineTo(0, 0.7); tri.closePath();
  [-1.0, 0, 1.0].forEach((x) => {
    const geo = new ExtrudeGeometry(tri, { depth: 1.5, bevelEnabled: false });
    geo.translate(0, 0, -0.85);
    part(g, geo, M.accent, null, x - 0.5, 1.5, 0);
  });
  part(g, cyl(0.2, 0.26, 2.8, 16), M.body, M.edge, 1.3, 1.6, -0.5);
  part(g, cyl(0.24, 0.24, 0.12, 16), M.accent, null, 1.3, 3.05, -0.5);
  part(g, box(3.0, 0.1, 0.4), M.body, M.edge, 0, 0.3, 1.45);
  const crates = [0, 1, 2].map(() => part(g, box(0.3, 0.28, 0.3), M.accent,
    null, 0, 0.5, 1.45));
  const gear = new Group();
  gear.position.set(-1.35, 2.35, 0.2);
  gear.add(new Mesh(gearGeo(0.42), M.accent));
  g.add(gear);
  return (t, f) => {
    crates.forEach((c, i) => {
      c.position.x = ((t * (0.35 + f * 0.5) + i) % 3) - 1.5;
    });
    gear.rotation.z = -t * (0.5 + f * 1.4);
  };
}

const BUILDERS = { tiers: shield, shield, arcs, frame, columns, stage, dome,
  building, factory };

export function buildForm(form, mats) {
  const group = new Group();
  const tick = (BUILDERS[form] || shield)(group, mats);
  return { group, tick };
}
