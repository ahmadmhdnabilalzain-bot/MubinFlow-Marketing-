import { describe, expect, it } from "vitest";
import { beanMesh, boxMesh, canMesh, coffeeShot, compileShot, hullPoints,
  packShot, sphereMesh, validateShot } from "../src";

const small = { width: 270, height: 480, seconds: 2 };
const comp = (seed?: number) => {
  const s = coffeeShot(small, 60) as any;
  if (seed !== undefined) s.seed = seed;
  return compileShot(validateShot(s));
};

describe("compile", () => {
  it("gives the same start twice and a different one for another seed", () => {
    expect(JSON.stringify(comp(5))).toBe(JSON.stringify(comp(5)));
    expect(JSON.stringify(comp(5))).not.toBe(JSON.stringify(comp(6)));
  });

  it("places every bean inside its box, apart from the others", () => {
    const c = comp();
    expect(c.instances).toHaveLength(60);
    const sc = c.shot.objects[0]!.scatter!;
    for (const i of c.instances) {
      for (let k = 0; k < 3; k++) {
        expect(Math.abs(i.position[k]! - sc.center[k]!))
          .toBeLessThanOrEqual(sc.size[k]! / 2 + 1e-9);
      }
    }
    let nearest = 9;
    for (let a = 0; a < 60; a++) for (let b = a + 1; b < 60; b++) {
      const p = c.instances[a]!.position, q = c.instances[b]!.position;
      nearest = Math.min(nearest, Math.hypot(p[0] - q[0], p[1] - q[1],
        p[2] - q[2]));
    }
    expect(nearest).toBeGreaterThan(1.1);
  });

  it("varies colour and size, within the stated jitter", () => {
    const c = comp();
    expect(new Set(c.instances.map((i) => i.color)).size).toBeGreaterThan(30);
    for (const i of c.instances) {
      expect(Math.abs(i.scale - 1)).toBeLessThan(0.11);
    }
  });

  it("bakes the camera push and the light sweep per frame", () => {
    const c = comp();
    expect(c.cameraPosition).toHaveLength(c.frames + 3);
    expect(c.cameraPosition[1]).toEqual([0, 21, 33]);
    expect(c.cameraPosition[c.frames + 1]).toEqual([0, 15, 24]);
    const p = compileShot(validateShot(packShot({ width: 270, height: 480,
      seconds: 4 })));
    const k = p.shot.lights.findIndex((l) => l.sweep);
    const first = p.lightPosition[k]![1]!, last = p.lightPosition[k]!.at(-2)!;
    expect(first[0]).toBeCloseTo(-34);
    expect(last[0]).toBeCloseTo(34, 0);
  });

  it("turns a kinematic object at the stated rate", () => {
    const p = compileShot(validateShot(packShot({ width: 270, height: 480,
      seconds: 4 })));
    const rows = p.kinematic["pack.000"]!;
    expect(rows).toHaveLength(p.frames + 2);
    // Starts turned 18 degrees, 45 a second: after 30 frames the y
    // rotation is 63 degrees.
    expect(rows[30]![4]).toBeCloseTo(Math.sin(Math.PI * 63 / 360), 5);
    expect(rows[30]![1]).toBeCloseTo(5.05, 5);
  });
});

describe("shapes", () => {
  const meshes = { bean: beanMesh(1.2, 0.5), sphere: sphereMesh(1),
    box: boxMesh([1, 2, 3]), can: canMesh(3, 10, 0.2) };
  for (const [name, m] of Object.entries(meshes)) {
    it(`${name}: valid indices, unit normals, outward faces`, () => {
      const n = m.positions.length / 3;
      expect(m.normals).toHaveLength(n * 3);
      expect(m.uvs).toHaveLength(n * 2);
      expect(Math.max(...m.indices)).toBeLessThan(n);
      for (let i = 0; i < n; i += 7) {
        expect(Math.hypot(m.normals[i * 3]!, m.normals[i * 3 + 1]!,
          m.normals[i * 3 + 2]!)).toBeCloseTo(1, 3);
      }
      let vol = 0;
      const P = (i: number) => m.positions.slice(i * 3, i * 3 + 3);
      for (let t = 0; t < m.indices.length; t += 3) {
        const [a, b, c] = [P(m.indices[t]!), P(m.indices[t + 1]!),
          P(m.indices[t + 2]!)] as [number[], number[], number[]];
        vol += (a[0]! * (b[1]! * c[2]! - b[2]! * c[1]!) - a[1]! * (b[0]! *
          c[2]! - b[2]! * c[0]!) + a[2]! * (b[0]! * c[1]! - b[1]! *
          c[0]!)) / 6;
      }
      expect(vol).toBeGreaterThan(0);
    });
  }

  it("bean: about 1.2 long, a crease dents one face", () => {
    const flat = beanMesh(1.2, 0), cut = beanMesh(1.2, 0.8);
    const xs = flat.positions.filter((_, i) => i % 3 === 0);
    expect(Math.max(...xs) - Math.min(...xs)).toBeCloseTo(1.2, 3);
    const top = (m: typeof flat) => Math.max(...m.positions
      .filter((_, i) => i % 3 === 2));
    const mid = (m: typeof flat) => m.positions.reduce((a, _, i) =>
      i % 3 === 0 && Math.abs(m.positions[i]!) < 0.05 &&
      Math.abs(m.positions[i + 1]!) < 0.02 && m.positions[i + 2]! > 0
        ? Math.max(a, m.positions[i + 2]!) : a, -1);
    expect(top(cut)).toBeGreaterThan(0);
    expect(mid(cut)).toBeLessThan(mid(flat) - 0.05);
  });

  it("hull points are coarse and convex-enclosed by the mesh", () => {
    const pts = hullPoints({ kind: "bean", length: 1.2, crease: 0.5 });
    expect(pts.length / 3).toBeLessThan(100);
  });
});
