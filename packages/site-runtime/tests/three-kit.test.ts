import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { THREE_KIT } from "../src/three-kit";
import { domeGeometry } from "../src/web-b/strands/dome";

const SHAPE = new RegExp("^(?:Sphere|Icosahedron|TorusKnot|Torus|"
  + "Octahedron|Dodecahedron|Tetrahedron|Capsule)Geometry$");
// the scene presets that draw a ring or a knot are not bundled by any
// adapter and are not handed the kit
const NOT_PAGE = ["scenes/glass.ts", "scenes/camera-path.ts"];

function sources(dir: string, out: string[] = []): string[] {
  for (const n of readdirSync(dir)) {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) sources(p, out);
    else if (/\.ts$/.test(n) && !/\.test\.ts$/.test(n)) out.push(p);
  }
  return out;
}

describe("the three.js kit the scene blocks are handed", () => {
  it("holds every class the page sources name through THREE.", () => {
    const roots = ["src", "../../tools/lib/web-runtime"];
    const used = new Set<string>();
    for (const r of roots) {
      for (const f of sources(r)) {
        if (NOT_PAGE.some((x) => f.endsWith(x))) continue;
        const t = readFileSync(f, "utf8");
        for (const m of t.matchAll(/\bTHREE\.([A-Z]\w+)/g)) used.add(m[1]!);
      }
    }
    const kit = new Set(Object.keys(THREE_KIT));
    expect([...used].filter((n) => !kit.has(n))).toEqual([]);
  });
  it("holds no shape class", () => {
    expect(Object.keys(THREE_KIT).filter((n) => SHAPE.test(n))).toEqual([]);
  });
  it("draws the dome with our own geometry", () => {
    const g = domeGeometry(2, 8, 4);
    const p = g.getAttribute("position");
    expect(p.count).toBe(9 * 5);
    for (let i = 0; i < p.count; i += 1) {
      const r = Math.hypot(p.getX(i), p.getY(i), p.getZ(i));
      expect(r).toBeCloseTo(2, 5);
      expect(p.getY(i)).toBeGreaterThanOrEqual(-1e-9);
    }
    expect(g.getIndex()!.count % 3).toBe(0);
  });
});
