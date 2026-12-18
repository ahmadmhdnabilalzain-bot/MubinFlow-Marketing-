// Rocks, cliffs, plants, trees, stumps and roots: seeded and organic.
import * as THREE from 'three';
import {
  PAL, bar, between, clamp, colourOf, dim, group, look, lump, mat, pick,
  pillar, rng, sph, tube, wm, cyl, seedOf, mesh, worldUV,
} from './kit.mjs';

const leafMat = (c) => mat(c, 0, 0.8, { double: true });

/** One rock or a cluster: displaced lumps sitting on the ground. */
export function rock(s, r) {
  const g = group();
  const n = s.count ?? 1;
  const stone = look('stone', s.colour ?? colourOf(r, 'stone'));
  for (let i = 0; i < n; i++) {
    const k = n === 1 ? 1 : between(r, 0.45, 1);
    const sc = [s.w / 2 * k, s.h / 2 * k, s.d / 2 * k];
    const rock = wm(lump(1, Math.floor(r() * 1e6), { scale: sc,
      rough: s.rough ?? 0.45, detail: 3, flat: true }), stone,
    n === 1 ? [0, sc[1] * 0.9, 0]
      : [(i - (n - 1) / 2) * s.w / n * 0.9, sc[1] * 0.9, between(r, -1, 1)
        * s.d * 0.25], [0, r() * 6, 0], 0.6);
    g.add(rock);
    if (s.moss) {
      const m = wm(lump(1, Math.floor(r() * 1e6), { scale:
        [sc[0] * 0.8, sc[1] * 0.35, sc[2] * 0.8], rough: 0.6, detail: 2 }),
      look('moss', '#8fbf6a'), [rock.position.x, sc[1] * 1.55,
        rock.position.z], [0, 0, 0], 0.3);
      g.add(m);
    }
  }
  return g;
}

/** A cliff or rock face: a subdivided block cut into horizontal beds. */
export function cliff(s, r) {
  const [w, d, h] = [s.w, s.d, s.h];
  const geo = new THREE.BoxGeometry(w, h, d, 28, 20, 8);
  const p = geo.attributes.position;
  const beds = Math.max(4, Math.round(h / 0.7));
  const seed = Math.floor(r() * 1e6);
  const jitter = (x, y, z) => Math.sin(x * 1.7 + seed) * Math.cos(z * 1.3)
    + Math.sin(y * 4.1 + x * 0.8) * 0.4;
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
    const bed = Math.floor(((y + h / 2) / h) * beds);
    const step = (bed % 2 ? 1 : -1) * d * 0.045;
    const out = (z > 0 ? 1 : z < 0 ? -1 : 0);
    const k = out * (step + jitter(x, y, z) * d * 0.05);
    const top = y > h * 0.45 ? (1 + jitter(x, 0, z) * 0.05) : 1;
    p.setXYZ(i, x, y * top + (y > h * 0.49 ? jitter(x, 0, z) * h * 0.03
      : 0), z + k);
  }
  const base = new THREE.Mesh(worldUV(geo, Math.max(0.6, w / 8)),
    look('stone', s.colour ?? '#a79f8e'));
  base.position.y = h / 2;
  const g = group(base);
  if (s.moss !== false) {
    g.add(wm(lump(1, 5, { scale: [w * 0.35, h * 0.04, d * 0.3], rough: 0.5 }),
      look('moss', '#86b05f'), [-w * 0.1, h * 1.005, 0], [0, 0, 0], 0.5));
  }
  return g;
}

/** A hill or mountainside: a displaced grid with ridges. */
export function mountain(s, r) {
  const geo = new THREE.PlaneGeometry(s.w, s.d, 90, 70);
  geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position;
  const seed = Math.floor(r() * 1e5);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) / s.w;
    const z = p.getZ(i) / s.d;
    const rad = Math.hypot(x * 1.6, z * 1.6);
    const peak = Math.max(0, 1 - rad);
    const rid = Math.abs(Math.sin(x * 9 + seed) * Math.cos(z * 7))
      + Math.abs(Math.sin(x * 23 + z * 17 + seed)) * 0.3;
    p.setY(i, peak ** 1.4 * s.h * (0.65 + rid * 0.35));
  }
  geo.computeVertexNormals();
  return group(wm(geo, look('stone', '#8c877b'), [0, 0, 0], [0, 0, 0], 2));
}

/** Leaf cluster: flat leaves fanned round a stem point. */
function leaves(g, at, n, len, colour, r, spread = 1) {
  const sh = new THREE.Shape();
  sh.moveTo(0, 0);
  sh.quadraticCurveTo(len * 0.35, len * 0.3, 0, len);
  sh.quadraticCurveTo(-len * 0.35, len * 0.3, 0, 0);
  const geo = new THREE.ShapeGeometry(sh, 4);
  const m = leafMat(colour);
  for (let i = 0; i < n; i++) {
    const l = mesh(geo, m, at);
    l.rotation.set(-0.5 - r() * spread, r() * Math.PI * 2, 0, 'YXZ');
    l.scale.setScalar(0.7 + r() * 0.6);
    g.add(l);
  }
}

/** Low plant: a tuft or mat of leaves (nettle, periwinkle, weeds). */
export function tuft(s, r) {
  const g = group();
  const c = s.colour ?? colourOf(r, 'leaf');
  const area = Math.max(s.w, s.d);
  const n = s.clumps ?? clamp(Math.round(area / 0.12), 3, 40);
  for (let i = 0; i < n; i++) {
    const x = between(r, -s.w / 2, s.w / 2) * 0.92;
    const z = between(r, -s.d / 2, s.d / 2) * 0.92;
    leaves(g, [x, 0, z], 9, clamp(s.h * 0.9, 0.03, 0.5), c, r, 0.8);
  }
  void area;
  return g;
}

/** Potted plant: pot, soil and leaves on stems. */
export function pottedPlant(s, r) {
  const g = group();
  const ph = s.h * 0.25;
  const pr = Math.min(s.w, s.d) * 0.28;
  g.add(wm(new THREE.CylinderGeometry(pr, pr * 0.7, ph, 28),
    look('paint', s.pot ?? '#b46a45', { rough: 0.8 }), [0, ph / 2, 0]));
  g.add(wm(new THREE.CylinderGeometry(pr * 0.94, pr * 0.94, 0.01, 24),
    mat('#3a2a20', 0, 1), [0, ph, 0]));
  const c = colourOf(r, 'leaf');
  for (let i = 0; i < 9; i++) {
    const a = r() * Math.PI * 2;
    const top = [Math.cos(a) * s.w * 0.28, ph + s.h * between(r, 0.5, 0.74),
      Math.sin(a) * s.d * 0.28];
    g.add(bar([0, ph, 0], top, 0.007, look('moss', '#5d7a3c'), 6));
    leaves(g, top, 4, s.h * 0.2, c, r, 1.2);
  }
  return g;
}

/** Shrub or bush: several branch tubes and leaf clouds. */
export function shrub(s, r) {
  const g = group();
  const wood = look('wood', '#6f4a2c');
  const c = colourOf(r, 'leaf');
  const n = 6;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + r();
    const top = [Math.cos(a) * s.w * 0.3, s.h * between(r, 0.6, 0.95),
      Math.sin(a) * s.d * 0.3];
    g.add(bar([0, 0, 0], top, 0.012 * Math.max(1, s.h), wood, 6));
    for (let k = 0; k < 3; k++) {
      g.add(wm(lump(1, Math.floor(r() * 1e6), { scale: [s.w * 0.16,
        s.h * 0.14, s.d * 0.16], rough: 0.5, detail: 2 }), leafMat(c),
      [top[0] + between(r, -1, 1) * s.w * 0.1, top[1]
        - s.h * 0.1 * k, top[2] + between(r, -1, 1) * s.d * 0.1]));
    }
  }
  return g;
}

/** Broadleaf tree: trunk, forks and rounded crowns. */
export function tree(s, r) {
  const g = group();
  const h = s.h;
  const bark = look('wood', '#6a5440');
  const trunkR = clamp(h * 0.025, 0.03, 0.4);
  g.add(pillar(trunkR, h * 0.45, bark, [0, 0, 0], 12, trunkR * 1.4));
  const c = colourOf(r, 'leaf');
  const n = 5;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const top = [Math.cos(a) * s.w * 0.22, h * between(r, 0.62, 0.8),
      Math.sin(a) * s.d * 0.22];
    g.add(bar([0, h * 0.4, 0], top, trunkR * 0.5, bark, 8));
    g.add(wm(lump(1, Math.floor(r() * 1e6), { scale: [s.w * 0.26, h * 0.18,
      s.d * 0.26], rough: 0.5, detail: 2 }), leafMat(c),
    [top[0], top[1] + h * 0.06, top[2]], [0, 0, 0], 2));
  }
  g.add(wm(lump(1, 3, { scale: [s.w * 0.3, h * 0.2, s.d * 0.3], rough: 0.4,
    detail: 2 }), leafMat(c), [0, h * 0.85, 0], [0, 0, 0], 2));
  return g;
}

/** Pine or conifer: a trunk and stacked, slightly ragged cones. */
export function pine(s, r) {
  const g = group();
  const h = s.h;
  const rad = Math.max(s.w, s.d) / 2 * 0.6;
  const bark = look('wood', '#5b4636');
  g.add(pillar(clamp(h * 0.025, 0.02, 0.4), h * 0.5, bark, [0, 0, 0], 10,
    clamp(h * 0.04, 0.03, 0.5)));
  const tiers = clamp(Math.round(h * 1.2), 4, 9);
  const c = s.colour ?? '#355c3a';
  for (let i = 0; i < tiers; i++) {
    const t = i / tiers;
    const rr = rad * (1 - t * 0.85) * between(r, 0.85, 1.1);
    const hh = h * 0.28;
    g.add(wm(new THREE.ConeGeometry(rr, hh, 10, 1),
      mat(c, 0, 0.9, { double: true }), [0, h * (0.2 + t * 0.7), 0],
      [0, r() * 6, 0], 2));
  }
  return g;
}

/** Quiver or desert tree: a fat forked trunk with spiky rosettes. */
export function quiverTree(s, r) {
  const g = group();
  const h = s.h;
  const bark = look('wood', '#9a7a52');
  const tr = clamp(s.w * 0.07, 0.05, 0.3);
  g.add(pillar(tr, h * 0.5, bark, [0, 0, 0], 14, tr * 1.5));
  const n = 4;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + 0.4;
    const top = [Math.cos(a) * s.w * 0.3, h * between(r, 0.8, 0.95),
      Math.sin(a) * s.d * 0.3];
    g.add(bar([0, h * 0.45, 0], top, tr * 0.5, bark, 10));
    leaves(g, top, 14, h * 0.2, '#6f8f5a', r, 1.4);
  }
  return g;
}

/** A cut stump: flared trunk, cut top with rings, roots. */
export function stump(s, r) {
  const g = group();
  const rad = Math.min(s.w, s.d) / 2;
  const h = s.h;
  const bark = look('wood', '#6a5440');
  g.add(wm(new THREE.CylinderGeometry(rad * 0.55, rad * 0.8, h, 24), bark,
    [0, h / 2, 0]));
  g.add(wm(new THREE.CylinderGeometry(rad * 0.53, rad * 0.53, 0.01, 24),
    look('wood', '#d2b48c'), [0, h + 0.003, 0]));
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + r();
    const len = rad * between(r, 0.9, 1.0);
    g.add(bar([Math.cos(a) * rad * 0.45, h * 0.35, Math.sin(a) * rad * 0.45],
      [Math.cos(a) * len, 0.02, Math.sin(a) * len], rad * 0.1, bark, 8));
  }
  if (s.moss) {
    g.add(wm(lump(1, 7, { scale: [rad * 0.35, h * 0.1, rad * 0.3],
      rough: 0.6 }), look('moss', '#86b05f'), [rad * 0.3, h * 0.7, rad * 0.4]));
  }
  return g;
}

/** Roots: curving tubes spreading from a centre. */
export function roots(s, r) {
  const g = group();
  const bark = look('wood', '#6a5440');
  const n = s.count ?? 6;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + r() * 0.5;
    const len = Math.max(s.w, s.d) * between(r, 0.35, 0.5);
    const pts = [[0, s.h * 0.8, 0],
      [Math.cos(a) * len * 0.3, s.h * 0.6, Math.sin(a) * len * 0.3],
      [Math.cos(a) * len * 0.7, s.h * 0.15, Math.sin(a) * len * 0.7],
      [Math.cos(a) * len, 0.01, Math.sin(a) * len]];
    g.add(wm(tube(pts, clamp(len * 0.07, 0.01, 0.2), 20), bark));
  }
  return g;
}
