// A product made from its measurements (millimetres in, metres out).
import { extrude, revolve, bounds, type Mesh } from "./mesh";
import { outlinePolygon, solveSketch, type SketchSpec } from "./sketch";
import { SpecError } from "./spec";
import type { P2 } from "./sketch";

export type ProductSpec =
  | { kind: "box"; widthMm: number; depthMm: number; heightMm: number;
      bevelMm?: number }
  | { kind: "cylinder"; diameterMm: number; heightMm: number;
      bevelMm?: number }
  | { kind: "bottle"; heightMm: number; bodyDiameterMm: number;
      neckDiameterMm: number; neckHeightMm: number;
      shoulderHeightMm: number; capHeightMm?: number }
  | { kind: "lathe"; profileMm: P2[] }
  | { kind: "sketch"; sketch: SketchSpec; depthMm: number };

export interface ProductMesh {
  mesh: Mesh;
  bevelM: number;
  /** A sketch's freedom left after solving, else 0. */
  freedom: number;
}

const m = (mm: number): number => mm / 1000;

function positive(spec: Record<string, unknown>): string[] {
  return Object.entries(spec)
    .filter(([k, v]) => k.endsWith("Mm") && typeof v === "number"
      && !(v > 0))
    .map(([k]) => `${k} must be above 0`);
}

function bottleProfile(s: Extract<ProductSpec, { kind: "bottle" }>): P2[] {
  const rb = m(s.bodyDiameterMm) / 2, rn = m(s.neckDiameterMm) / 2;
  const h = m(s.heightMm), cap = m(s.capHeightMm ?? 0);
  const neckTop = h - cap, neckBase = neckTop - m(s.neckHeightMm);
  const shoulder = neckBase - m(s.shoulderHeightMm);
  const pts: P2[] = [[0, 0], [rb * 0.9, 0], [rb, m(2)], [rb, shoulder]];
  for (let i = 1; i <= 6; i++) {
    const t = i / 6, e = t * t * (3 - 2 * t);
    pts.push([rb + (rn - rb) * e, shoulder + (neckBase - shoulder) * t]);
  }
  pts.push([rn, neckTop]);
  if (cap > 0) pts.push([rn * 1.12, neckTop], [rn * 1.12, h], [0, h]);
  else pts.push([rn * 0.8, h], [0, h]);
  return pts;
}

function rounded(r: number, h: number, bevel: number): P2[] {
  const b = Math.min(bevel, r / 2, h / 2);
  return b > 0 ? [[0, 0], [r - b, 0], [r, b], [r, h - b], [r - b, h],
    [0, h]] : [[0, 0], [r, 0], [r, h], [0, h]];
}

export function buildProduct(spec: ProductSpec): ProductMesh {
  const problems = positive(spec as unknown as Record<string, unknown>);
  if (problems.length) throw new SpecError(problems);
  const bevelM = m("bevelMm" in spec ? spec.bevelMm ?? 0 : 0);
  switch (spec.kind) {
    case "box": {
      const w = m(spec.widthMm) / 2, d = m(spec.depthMm) / 2;
      const poly: P2[] = [[-w, -d], [w, -d], [w, d], [-w, d]];
      return { mesh: extrude(poly, m(spec.heightMm)), bevelM, freedom: 0 };
    }
    case "cylinder":
      return { mesh: revolve(rounded(m(spec.diameterMm) / 2,
        m(spec.heightMm), bevelM)), bevelM: 0, freedom: 0 };
    case "bottle":
      return { mesh: revolve(bottleProfile(spec)), bevelM: 0, freedom: 0 };
    case "lathe":
      return { mesh: revolve(spec.profileMm.map(([r, z]): P2 =>
        [m(r), m(z)])), bevelM: 0, freedom: 0 };
    case "sketch": {
      const solved = solveSketch(spec.sketch);
      if (!solved.ok) throw new SpecError(
        [`sketch cannot be solved (residual ${solved.residual})`]);
      const poly = outlinePolygon(spec.sketch, solved).map(
        ([x, y]): P2 => [m(x), m(y)]);
      return { mesh: extrude(poly, m(spec.depthMm)), bevelM,
        freedom: solved.freedom };
    }
  }
}

export const productBounds = (p: ProductMesh) => bounds(p.mesh.vertices);
