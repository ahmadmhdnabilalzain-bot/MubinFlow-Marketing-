// The shapes of a recipe as Three.js geometry. Nothing here needs a
// browser: the geometry is built from numbers.
import * as THREE from "three";
import type { MarketingShape } from "./types";

function roundedRect(w: number, h: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2, k = Math.min(r, w / 2, h / 2);
  s.moveTo(x + k, y);
  s.lineTo(x + w - k, y); s.quadraticCurveTo(x + w, y, x + w, y + k);
  s.lineTo(x + w, y + h - k); s.quadraticCurveTo(x + w, y + h, x + w - k,
    y + h);
  s.lineTo(x + k, y + h); s.quadraticCurveTo(x, y + h, x, y + h - k);
  s.lineTo(x, y + k); s.quadraticCurveTo(x, y, x + k, y);
  return s;
}

/** A rounded box: a rounded outline pushed out, its edges bevelled. */
function rbox(w: number, h: number, d: number, r: number) {
  const bevel = Math.min(r * 0.35, d * 0.35, 0.4);
  const g = new THREE.ExtrudeGeometry(roundedRect(w - 2 * bevel,
    h - 2 * bevel, Math.max(0.01, r - bevel)), { depth: d - 2 * bevel,
    bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel,
    bevelSegments: 3, curveSegments: 10 });
  g.translate(0, 0, -(d - 2 * bevel) / 2);
  return g;
}

/** A flat face whose uvs run 0 to 1 over the part of the design it
 * shows. */
function plane(w: number, h: number, r: number,
  rect: [number, number, number, number]) {
  const g = r > 0.001
    ? new THREE.ShapeGeometry(roundedRect(w, h, r), 10)
    : new THREE.PlaneGeometry(w, h);
  const p = g.attributes["position"]!, uv = g.attributes["uv"]!;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) / w + 0.5, v = p.getY(i) / h + 0.5;
    uv.setXY(i, rect[0] + u * (rect[2] - rect[0]),
      rect[1] + v * (rect[3] - rect[1]));
  }
  return g;
}

/** A sheet bent into a pillow, optionally pinched at both ends,
 * narrowing towards the top, or waisted. */
function sheet(s: Extract<MarketingShape, { kind: "sheet" }>,
  rect: [number, number, number, number]) {
  const g = new THREE.PlaneGeometry(s.w, s.h, 36, 48);
  const p = g.attributes["position"]!, uv = g.attributes["uv"]!;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) / s.w * 2, v = p.getY(i) / s.h * 2;
    const base = Math.max(0, (1 - u * u) * (1 - v * v)) ** 0.55;
    const pinch = 1 - (s.pinch ?? 0) * Math.abs(v) ** 5;
    const narrow = 1 - (s.taper ?? 0) * v - (s.waist ?? 0)
      * (1 - Math.abs(v)) ** 2;
    p.setXYZ(i, p.getX(i) * narrow, p.getY(i), s.bulge * base * pinch);
    uv.setXY(i, rect[0] + (u / 2 + 0.5) * (rect[2] - rect[0]),
      rect[1] + (v / 2 + 0.5) * (rect[3] - rect[1]));
  }
  g.computeVertexNormals();
  return g;
}

export function marketingGeometry(s: MarketingShape,
  rect: [number, number, number, number] = [0, 0, 1, 1]):
  THREE.BufferGeometry {
  switch (s.kind) {
    case "rbox": return rbox(s.w, s.h, s.d, s.r);
    case "cyl": return new THREE.CylinderGeometry(s.top ?? s.r, s.r, s.h,
      56, 1);
    case "sphere": {
      const g = new THREE.SphereGeometry(s.r, 40, 28);
      g.scale(s.sx ?? 1, s.sy ?? 1, s.sz ?? 1);
      return g;
    }
    case "torus": return new THREE.TorusGeometry(s.r, s.tube, 14, 56,
      s.arc * Math.PI / 180);
    case "plane": return plane(s.w, s.h, s.r ?? 0, rect);
    case "sheet": return sheet(s, rect);
  }
}
