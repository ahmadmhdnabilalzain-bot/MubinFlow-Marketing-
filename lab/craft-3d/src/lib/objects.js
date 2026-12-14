// Three hero objects built only from rounded, bevelled, lit geometry.
// Rule: no MeshBasicMaterial on a lit prop. Screens use an emissive
// standard material so glass reflections and the HDRI still reach them.
import {
  Group, LatheGeometry, Mesh, MeshStandardMaterial, SRGBColorSpace, Vector2,
} from 'three';
import {
  cable, fromSvgPath, puck, roundedPlane, slab,
} from './shapes.js';

const mesh = (g, m, x = 0, y = 0, z = 0) => {
  const o = new Mesh(g, m);
  o.position.set(x, y, z);
  return o;
};

// Upright hardback: two covers, spine, paper block, embossed emblem.
export function makeBook(m, emblemPath) {
  const g = new Group(), W = 1.7, H = 2.4, T = 0.42;
  g.add(mesh(slab(W, H, 0.06, 0.03), m.blue, 0, 0, T / 2));
  g.add(mesh(slab(W, H, 0.06, 0.03), m.blue, 0, 0, -T / 2));
  g.add(mesh(slab(0.1, H, T + 0.06, 0.05), m.blue, -W / 2 + 0.05, 0, 0));
  g.add(mesh(slab(W - 0.2, H - 0.1, T - 0.04, 0.012), m.paper, 0.05, 0, 0));
  const mark = mesh(fromSvgPath(emblemPath, 0.8, 0.03, 0.012), m.satin);
  mark.position.set(0.05, 0.35, T / 2 + 0.03);
  g.add(mark);
  const ribbon = mesh(cable([[0.4, H / 2 - 0.05, 0], [0.45, 0.6, -0.1],
    [0.52, -H / 2 + 0.1, 0.3], [0.7, -H / 2 + 0.02, 0.62]], 0.018), m.ink);
  ribbon.scale.z = 0.35;
  g.add(ribbon);
  return g;
}

// Phone: satin body, glass cover, emissive screen from a real screenshot.
export function makeDevice(m, tex, anisotropy = 8) {
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = anisotropy;
  const g = new Group(), W = 1.12, H = 2.3, T = 0.13;
  g.add(mesh(slab(W, H, T, 0.13, 8), m.satin));
  const screen = new MeshStandardMaterial({
    color: '#000', emissive: '#fff', emissiveMap: tex,
    emissiveIntensity: 1.15, roughness: 0.2, metalness: 0,
  });
  const face = roundedPlane(W - 0.1, H - 0.1, 0.09);
  g.userData.face = mesh(face, screen, 0, 0, T / 2 + 0.002);
  g.add(g.userData.face);
  g.userData.screen = screen;
  return g;
}

// Seal: lathe handle with fillets over a lacquer base and a bevelled emblem.
export function makeSeal(m, emblemPath) {
  const g = new Group();
  const prof = [[0, 0], [0.8, 0], [0.86, 0.02], [0.9, 0.08], [0.9, 0.2],
    [0.86, 0.26], [0.7, 0.3], [0.3, 0.32], [0.26, 0.45], [0.2, 0.9],
    [0.26, 1.3], [0.38, 1.55], [0.3, 1.78], [0, 1.82]];
  const lathe = new LatheGeometry(prof.map(([x, y]) => new Vector2(x, y)), 96);
  g.add(mesh(lathe, m.ink));
  // The impression: a lacquered wax disc with the emblem raised on it.
  const wax = mesh(puck(0.78, 0.1, 0.04), m.blue, 0.2, 0, 1.75);
  const star = mesh(fromSvgPath(emblemPath, 0.8, 0.05, 0.018), m.blue);
  star.rotation.x = -Math.PI / 2;
  star.position.set(0.2, 0.1, 1.75);
  g.add(wax, star);
  return g;
}

export const EMBLEM = 'M50 0 L61 35 L98 35 L68 57 L79 92 L50 71 L21 92 '
  + 'L32 57 L2 35 L39 35 Z';

// Laptop: satin base and lid, real screenshot on the lit lid.
export function makeLaptop(m, tex, anisotropy = 8) {
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = anisotropy;
  const g = new Group(), W = 3.2, D = 1.3, H = 2.0;
  g.add(mesh(slab(W, 0.1, D, 0.05), m.satin, 0, 0.05, 0));
  const lid = new Group();
  lid.add(mesh(slab(W, H, 0.07, 0.04), m.satin, 0, H / 2, 0));
  const screen = new MeshStandardMaterial({
    color: '#000', emissive: '#fff', emissiveMap: tex,
    emissiveIntensity: 1.15, roughness: 0.25, metalness: 0,
  });
  const face = roundedPlane(W - 0.14, H - 0.14, 0.03);
  g.userData.face = mesh(face, screen, 0, H / 2, 0.037);
  lid.add(g.userData.face);
  lid.position.set(0, 0.1, -D / 2 + 0.05);
  lid.rotation.x = -0.1; // leaned back
  g.add(lid);
  g.userData.screen = screen;
  g.userData.lid = lid;
  return g;
}
