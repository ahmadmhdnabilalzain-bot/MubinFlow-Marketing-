import { describe, expect, it } from "vitest";
import { NodeIO } from "@gltf-transform/core";
import {
  boxSolid, checkClosed, fracture, fractureGlb, measureSolid, prismSolid,
} from "./fracture";

const near = (a: number, b: number, rel = 1e-9) =>
  Math.abs(a - b) <= rel * Math.max(Math.abs(a), Math.abs(b), 1e-12);

describe("made solids", () => {
  it("a box and a prism are closed and have the true volume", () => {
    const b = boxSolid(2, 3, 4);
    expect(checkClosed(b).watertight).toBe(true);
    expect(near(measureSolid(b).volume, 24)).toBe(true);
    const p = prismSolid(6, 1, 2);            // regular hexagon, side 1
    expect(checkClosed(p).watertight).toBe(true);
    expect(near(measureSolid(p).volume, (3 * Math.sqrt(3) / 2) * 2)).toBe(true);
  });

  it("a hole in a solid is seen as not watertight", () => {
    const b = boxSolid(1, 1, 1).slice(1);
    expect(checkClosed(b).watertight).toBe(false);
    expect(checkClosed(b).openEdges).toBeGreaterThan(0);
  });
});

describe("voronoi shards", () => {
  for (const [name, solid] of [["box", boxSolid(2, 3, 4)],
    ["prism", prismSolid(6, 1.2, 2)]] as const) {
    it(`${name}: every shard is watertight`, () => {
      const f = fracture(solid, { count: 24, seed: 7 });
      expect(f.shards.length).toBe(24);
      for (const s of f.shards) {
        expect(checkClosed(s.faces)).toMatchObject({ watertight: true });
        expect(s.volume).toBeGreaterThan(0);
      }
    });

    it(`${name}: the shards keep the total volume`, () => {
      const f = fracture(solid, { count: 24, seed: 7 });
      const sum = f.shards.reduce((a, s) => a + s.volume, 0);
      expect(near(sum, measureSolid(solid).volume, 1e-9)).toBe(true);
    });
  }

  it("shard centres lie inside the solid's bounds", () => {
    const f = fracture(boxSolid(2, 3, 4), { count: 16, seed: 3 });
    for (const s of f.shards) {
      expect(Math.abs(s.centre[0])).toBeLessThan(1);
      expect(Math.abs(s.centre[1])).toBeLessThan(1.5);
      expect(Math.abs(s.centre[2])).toBeLessThan(2);
    }
  });

  it("cut faces are flagged inner, the first cut leaves outer ones", () => {
    const f = fracture(boxSolid(1, 1, 1), { count: 8, seed: 5 });
    for (const s of f.shards) {
      expect(s.faces.some((x) => x.inner)).toBe(true);
    }
    expect(f.shards.some((s) => s.faces.some((x) => !x.inner))).toBe(true);
  });

  it("one seed is the whole object, and the count is respected", () => {
    const one = fracture(boxSolid(1, 1, 1), { count: 1 });
    expect(one.shards).toHaveLength(1);
    expect(near(one.shards[0]!.volume, 1)).toBe(true);
    expect(fracture(boxSolid(1, 1, 1), { count: 5.9 }).seeds).toHaveLength(5);
  });

  it("the same seed gives the same shards, another seed does not", () => {
    const a = fracture(boxSolid(1, 1, 1), { count: 10, seed: 9 });
    const b = fracture(boxSolid(1, 1, 1), { count: 10, seed: 9 });
    const c = fracture(boxSolid(1, 1, 1), { count: 10, seed: 10 });
    expect(JSON.stringify(a.shards)).toBe(JSON.stringify(b.shards));
    expect(JSON.stringify(a.shards)).not.toBe(JSON.stringify(c.shards));
  });

  it("64 shards of a box stay closed and keep the volume", () => {
    const f = fracture(boxSolid(2, 2, 2), { count: 64, seed: 2 });
    expect(f.shards.length).toBe(64);
    expect(f.shards.every((s) => checkClosed(s.faces).watertight)).toBe(true);
    const sum = f.shards.reduce((a, s) => a + s.volume, 0);
    expect(near(sum, 8, 1e-9)).toBe(true);
  });
});

describe("the shard glb", () => {
  it("has one node per shard with centre and volume, two materials",
    async () => {
      const f = fracture(prismSolid(6, 1, 2), { count: 12, seed: 4 });
      const doc = await new NodeIO().readBinary(await fractureGlb(f));
      const nodes = doc.getRoot().listNodes();
      expect(nodes).toHaveLength(12);
      const x = nodes[3]!.getExtras() as { centre: number[]; volume: number };
      expect(x.centre).toHaveLength(3);
      expect(near(x.volume, f.shards[3]!.volume, 1e-9)).toBe(true);
      const mats = doc.getRoot().listMaterials().map((m) => m.getName());
      expect(mats.sort()).toEqual(["inner", "outer"]);
      for (const n of nodes) {
        const prims = n.getMesh()!.listPrimitives();
        expect(prims.length).toBeGreaterThan(0);
      }
    });
});
