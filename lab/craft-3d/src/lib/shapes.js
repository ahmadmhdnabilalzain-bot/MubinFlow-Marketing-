// Procedural modelling without hand-boxed geometry: every edge carries a
// bevel so highlights catch it. Radii are in scene units.
import {
  CatmullRomCurve3, ExtrudeGeometry, LatheGeometry, Shape,
  ShapeGeometry, TubeGeometry, Vector2, Vector3,
} from 'three';
import { SVGLoader } from '@add/loaders/SVGLoader.js';
import { RoundedBoxGeometry } from '@add/geometries/RoundedBoxGeometry.js';

// Slab with rounded corners and edges: devices, cards, plinths.
export function slab(w, h, d, r = 0.06, seg = 6) {
  return new RoundedBoxGeometry(w, h, d, seg, Math.min(r, d / 2 - 1e-3));
}

// Puck or bottle body: a lathe over a rounded-rectangle profile.
export function puck(radius, height, bevel = 0.08, seg = 10) {
  const pts = [new Vector2(0, 0)];
  const arc = (cx, cy, a0) => {
    for (let i = 0; i <= seg; i++) {
      const a = a0 + (i / seg) * (Math.PI / 2);
      pts.push(new Vector2(cx + Math.cos(a) * bevel, cy + Math.sin(a) * bevel));
    }
  };
  arc(radius - bevel, bevel, -Math.PI / 2);
  arc(radius - bevel, height - bevel, 0);
  pts.push(new Vector2(0, height));
  return new LatheGeometry(pts, 96);
}

// Rounded-rectangle outline, extruded with a real bevel.
export function plate(w, h, depth, corner = 0.3, bevel = 0.05) {
  const s = new Shape(), x = -w / 2, y = -h / 2, r = corner;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  const g = new ExtrudeGeometry(s, {
    depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel,
    bevelSegments: 5, curveSegments: 24,
  });
  g.translate(0, 0, -depth / 2);
  return g;
}

// Glass vial: a tall lathe body with bevelled ends, a bottle not an orb.
export const pill = (r, len) => puck(r, len + 2 * r, r * 0.55);

// Flat rounded rectangle with 0..1 UVs: a screen that fits a rounded body.
export function roundedPlane(w, h, r) {
  const s = new Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  const g = new ShapeGeometry(s, 16);
  const uv = g.attributes.uv, p = g.attributes.position;
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, (p.getX(i) - x) / w, (p.getY(i) - y) / h);
  }
  return g;
}

// SVG path string -> bevelled extrusion, centred, scaled to `size`.
// `depth` and `bevel` are scene units (not SVG units), so a 0.8 emblem
// with depth 0.03 really stands 0.03 proud and its bevel catches light.
export function fromSvgPath(d, size, depth = 0.08, bevel = 0.02) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`;
  const data = new SVGLoader().parse(svg);
  const shapes = data.paths.flatMap((p) => SVGLoader.createShapes(p));
  const flat = new ShapeGeometry(shapes);
  flat.computeBoundingBox();
  const fb = flat.boundingBox;
  const k = size / Math.max(fb.max.x - fb.min.x, fb.max.y - fb.min.y);
  const g = new ExtrudeGeometry(shapes, {
    depth: depth / k, bevelEnabled: true, bevelThickness: bevel / k,
    bevelSize: bevel / k, bevelSegments: 4, curveSegments: 24,
  });
  g.translate(-(fb.max.x + fb.min.x) / 2, -(fb.max.y + fb.min.y) / 2, 0);
  g.rotateX(Math.PI); // SVG y points down; a rotation keeps the winding
  g.scale(k, k, k);
  g.translate(0, 0, depth);
  return g;
}

// Round tube along points: cables, ribbons, handles.
export function cable(points, radius = 0.02, seg = 96) {
  const curve = new CatmullRomCurve3(points.map((p) => new Vector3(...p)));
  return new TubeGeometry(curve, seg, radius, 16, false);
}
