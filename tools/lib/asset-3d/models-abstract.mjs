// Abstract brand forms.
import * as THREE from 'three';
import {
  mat,
  mesh,
  sph,
  torus,
  tube,
  group,
  plinth,
  grounded,
  asItem,
} from './shapes.mjs';
import { MARKETING_PALETTE as P } from './palette.mjs';

function knot() {
  const pts = [];
  for (let i = 0; i < 64; i++) {
    const t = (i / 64) * Math.PI * 2;
    pts.push([
      (Math.sin(t) + 2 * Math.sin(2 * t)) * 0.08,
      (Math.cos(t) - 2 * Math.cos(2 * t)) * 0.08,
      -Math.sin(3 * t) * 0.08,
    ]);
  }
  const k = mesh(
    tube(pts, 0.04, 220, true),
    mat(P.mark, 1, 0.25, { tex: 'brushed' }),
  );
  k.position.y = 0.35;
  return group(plinth(0.08, 0.2, mat(P.ink2, 0, 0.5)), k);
}

function rings() {
  const g = group();
  const cols = [P.ink, P.mark, P.ink2, P.paper, P.mark];
  cols.forEach((c, i) => {
    const r = mesh(
      torus(0.16 - i * 0.022, 0.026, 56, 18),
      mat(c, 0.4, 0.35),
      [0, 0.03 + i * 0.058, 0],
      [Math.PI / 2, 0, 0],
    );
    g.add(r);
  });
  return g;
}

function gem() {
  const geo = new THREE.IcosahedronGeometry(0.2, 1).toNonIndexed();
  geo.computeVertexNormals();
  const m = mesh(
    geo,
    new THREE.MeshStandardMaterial({
      color: P.mark,
      metalness: 0.9,
      roughness: 0.18,
      flatShading: true,
      name: 'gem',
    }),
    [0, 0.35, 0],
  );
  m.rotation.set(0.5, 0.3, 0);
  return group(plinth(0.06, 0.18, mat(P.ink, 0, 0.4)), m);
}

function arches() {
  const g = group();
  [
    [0.5, P.ink2],
    [0.38, P.mark],
    [0.26, P.paper],
  ].forEach(([h, c], i) => {
    const s = new THREE.Shape();
    const w = 0.12 + (2 - i) * 0.06;
    s.moveTo(-w, 0);
    s.lineTo(-w, h - w);
    s.absarc(0, h - w, w, Math.PI, 0, true);
    s.lineTo(w, 0);
    const hole = new THREE.Path();
    hole.moveTo(-w + 0.04, 0);
    hole.lineTo(-w + 0.04, h - w);
    hole.absarc(0, h - w, w - 0.04, Math.PI, 0, true);
    hole.lineTo(w - 0.04, 0);
    s.holes.push(hole);
    const geo = new THREE.ExtrudeGeometry(s, {
      depth: 0.05,
      bevelEnabled: false,
      curveSegments: 24,
    });
    g.add(mesh(geo, mat(c, 0.2, 0.45), [0, 0, -i * 0.09]));
  });
  return g;
}

function orbit() {
  const g = group(
    mesh(sph(0.1, 48), mat(P.ink, 0.5, 0.3, { tex: 'grain' }), [0, 0.3, 0]),
  );
  [0.2, 0.28].forEach((r, i) => {
    const ring = mesh(
      torus(r, 0.004, 96, 8),
      mat(P.onInk2, 0.8, 0.3),
      [0, 0.3, 0],
      [Math.PI / 2 + i * 0.5, 0, i * 0.4],
    );
    const dot = mesh(sph(0.025), mat(P.mark, 0.8, 0.25), [r, 0.3, 0]);
    dot.rotation.copy(ring.rotation);
    dot.position.applyEuler(ring.rotation).add(new THREE.Vector3(0, 0.3, 0));
    g.add(ring, dot);
  });
  return grounded(g);
}

export const MODELS_ABSTRACT = [
  asItem(
    'knot-form',
    'Abstract trefoil knot form',
    'abstract',
    ['brand', 'knot'],
    knot,
  ),
  asItem(
    'stacked-rings',
    'Stacked rings form',
    'abstract',
    ['brand', 'rings'],
    rings,
  ),
  asItem(
    'faceted-gem',
    'Faceted gem form on plinth',
    'abstract',
    ['brand', 'gem'],
    gem,
  ),
  asItem(
    'triple-arch',
    'Three nested arches form',
    'abstract',
    ['brand', 'arch'],
    arches,
  ),
  asItem(
    'orbit-form',
    'Orbit sphere form',
    'abstract',
    ['brand', 'orbit'],
    orbit,
  ),
];
