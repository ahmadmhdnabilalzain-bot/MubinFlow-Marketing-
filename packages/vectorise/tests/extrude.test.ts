import { describe, expect, it } from "vitest";
import { extrudeSvg, Refusal, type Part } from "../src/extrude";

const svg = (body: string) => `<svg xmlns="http://www.w3.org/2000/svg" `
  + `viewBox="0 0 100 100">${body}</svg>`;
const SQUARE = svg('<rect x="10" y="10" width="80" height="80" '
  + 'fill="#c8102e"/>');
// A 80 x 80 square with a 40 x 40 hole (even-odd, two subpaths).
const FRAME = svg('<path fill="#112233" d="M10 10H90V90H10Z '
  + 'M30 30V70H70V30Z"/>');
const refuse = (s: string, o = {}) => {
  try { extrudeSvg(s, o); } catch (e) {
    expect(e).toBeInstanceOf(Refusal);
    return (e as Error).message;
  }
  throw new Error("expected a refusal");
};

type V = number[];
const sub = (a: V, b: V) => a.map((v, i) => v - b[i]!);
const cross3 = (a: V, b: V) => [a[1]! * b[2]! - a[2]! * b[1]!,
  a[2]! * b[0]! - a[0]! * b[2]!, a[0]! * b[1]! - a[1]! * b[0]!];
const at = (p: Part, j: number) => [p.positions[j]!, p.positions[j + 1]!,
  p.positions[j + 2]!];
/** The face normal of triangle i (length = twice the area), and the
 * first of its three vertex indices (times three). */
function face(p: Part, i: number): { n: V; v: number[] } {
  const v = [0, 1, 2].map((k) => p.indices[i + k]! * 3);
  const [A, B, C] = v.map((j) => at(p, j));
  return { n: cross3(sub(B!, A!), sub(C!, A!)), v };
}

/** Area of the triangles whose normal is +y (the top caps, lying flat). */
function topArea(p: Part): number {
  let a = 0;
  for (let i = 0; i < p.indices.length; i += 3) {
    const { n, v } = face(p, i);
    if (v.every((j) => p.normals[j + 1] === 1)) a += Math.hypot(...n) / 2;
  }
  return a;
}

describe("extrudeSvg: shape and scale", () => {
  it("scales the longest side to the size and stands on y = 0", () => {
    const { parts, report } = extrudeSvg(SQUARE, { size: 0.5, depth: 0.1 });
    const ys = parts.flatMap((p) => Array.from(p.positions)
      .filter((_, i) => i % 3 === 1));
    expect(Math.min(...ys)).toBeCloseTo(0, 6);
    expect(report.extent[0]).toBeCloseTo(0.55, 5);
    expect(parts.map((p) => p.name)).toEqual(["shape-1", "plinth"]);
    expect(parts[0]!.fill).toBe("#c8102e");
  });

  it("keeps the hole of a frame: the cap area is outline minus hole", () => {
    const { parts } = extrudeSvg(FRAME, { size: 0.8, pose: "flat" });
    // 80 x 80 outline, 40 x 40 hole, scaled by 0.8 / 80 = 0.01.
    expect(topArea(parts[0]!)).toBeCloseTo((6400 - 1600) * 1e-4, 6);
  });

  it("reads arcs, quadratics and relative commands", () => {
    const arcs = svg('<path fill="#000" d="M10 50A40 40 0 0 1 90 50Z"/>'
      + '<path fill="#000" d="M10 90q40-30 80 0z"/>');
    const { parts } = extrudeSvg(arcs, { pose: "flat" });
    expect(parts).toHaveLength(2);
    for (const p of parts) expect(topArea(p)).toBeGreaterThan(0);
  });

  it("flattens curves and reads circles", () => {
    const disc = svg('<circle cx="50" cy="50" r="40" fill="#000"/>');
    const { parts } = extrudeSvg(disc, { size: 1, pose: "flat" });
    const r = 0.5, polygon = 0.5 * 48 * r * r * Math.sin((2 * Math.PI) / 48);
    expect(topArea(parts[0]!)).toBeCloseTo(polygon, 6);
    const curve = svg('<path fill="#000" d="M10 90C10 10 90 10 90 90Z"/>');
    expect(extrudeSvg(curve).report.points).toBeGreaterThan(8);
  });

  it("walls face outwards and caps agree with their normals", () => {
    const { parts } = extrudeSvg(FRAME, { pose: "flat" });
    const p = parts[0]!;
    for (let i = 0; i < p.indices.length; i += 3) {
      const { n, v } = face(p, i);
      const want = [p.normals[v[0]!]!, p.normals[v[0]! + 1]!,
        p.normals[v[0]! + 2]!];
      expect(n.reduce((s, x, k) => s + x * want[k]!, 0)).toBeGreaterThan(0);
    }
  });

  it("applies the plain move of a group to its shapes", () => {
    const moved = svg('<g transform="translate(40,0)" fill="#111111">'
      + '<rect width="20" height="20"/></g><rect x="0" width="20" '
      + 'height="20" fill="#222222"/>');
    const { parts } = extrudeSvg(moved, { size: 0.6, pose: "flat" });
    const left = (p: Part) => Math.min(...Array.from(p.positions)
      .filter((_, i) => i % 3 === 0));
    expect(left(parts[0]!)).toBeGreaterThan(left(parts[1]!));
    expect(parts[0]!.fill).toBe("#111111");
  });

  it("lies on the ground when flat and has no plinth", () => {
    const { parts, report } = extrudeSvg(SQUARE, { pose: "flat", depth: 0.04 });
    expect(parts).toHaveLength(1);
    expect(report.extent[1]).toBeCloseTo(0.04, 6);
  });
});

describe("extrudeSvg: marks that cannot be extruded are refused", () => {
  it("names text, gradients and transforms in plain words", () => {
    expect(refuse(svg("<text>Logo</text>"))).toMatch(/<text>.*plain shapes/);
    expect(refuse(svg('<linearGradient id="g"/>'))).toMatch(/gradient/i);
    expect(refuse(svg('<rect width="9" height="9" fill="#000" '
      + 'transform="rotate(30)"/>'))).toMatch(/transform/);
    expect(refuse(svg('<g transform="scale(2)"><rect width="9" height="9"/>'
      + "</g>"))).toMatch(/transform/);
  });

  it("refuses an unfilled or empty mark and unreadable paths", () => {
    expect(refuse(svg('<circle cx="5" cy="5" r="4" fill="none" '
      + 'stroke="#000"/>'))).toMatch(/no filled shape/);
    expect(refuse(svg(""))).toMatch(/no filled shape/);
    expect(refuse(svg('<path d="M0 0L10 x L5 5Z" fill="#000"/>')))
      .toMatch(/cannot be read|no filled shape/);
  });

  it("refuses a zero-area sliver and a crossing outline", () => {
    expect(refuse(svg('<polygon points="0,0 10,0 20,0" fill="#000"/>')))
      .toMatch(/no filled shape/);
    expect(refuse(svg('<polygon points="0,0 10,10 10,0 0,10" fill="#000"/>')))
      .toMatch(/crosses itself|no filled shape/);
  });

  it("refuses a mark over the point or triangle budget", () => {
    expect(refuse(FRAME, { maxPoints: 5 })).toMatch(/points, over 5/);
    expect(refuse(FRAME, { maxTriangles: 20 })).toMatch(/triangles, over 20/);
  });
});

describe("extrudeSvg: colours", () => {
  it("reads short, named and styled fills; notes the odd ones", () => {
    const m = extrudeSvg(svg('<rect width="9" height="9" fill="#f00"/>'
      + '<rect x="20" width="9" height="9" style="fill:#00ff00"/>'
      + '<rect x="40" width="9" height="9" fill="white"/>'
      + '<rect x="60" width="9" height="9" fill="teal"/>'));
    expect(m.parts.map((p) => p.fill).slice(0, 4)).toEqual(["#ff0000",
      "#00ff00", "#ffffff", "#808080"]);
    expect(m.report.notes[0]).toMatch(/not a plain colour/);
  });
});
