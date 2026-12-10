import { describe, expect, it } from "vitest";
import { creditLine, creditsFor, SOURCES } from "./sources";
import { BOX, fakeFetch } from "./fixtures";
import { buildPlace } from "./scene";
import { standInTown } from "./stand-in";
import { validatePlace } from "./place-spec";
import { decodePng } from "./png";

const deps = { fetch: fakeFetch(), osm: standInTown(BOX, 5, 4),
  textureOut: "ground.png" };
const small = { bbox: BOX, cols: 33, rows: 33, width: 320, height: 180 };

describe("place spec", () => {
  it("fills defaults and rejects nonsense", () => {
    const s = validatePlace({ bbox: BOX });
    expect(s.flight.kind).toBe("reveal");
    expect(s.imagery.kind).toBe("drawn");
    expect(() => validatePlace({ bbox: BOX, cols: 5 })).toThrow(/cols/);
    expect(() => validatePlace({ bbox: BOX, flight: { kind: "loop" as
      never } })).toThrow(/flight kind/);
    expect(() => validatePlace({ bbox: BOX, flight: { altitude: 5 } as
      never })).toThrow(/altitude/);
    expect(() => validatePlace({ bbox: BOX, imagery: { kind: "user",
      path: "a.png" } })).toThrow(/licence/);
  });
});

describe("sources and credits", () => {
  it("never fetches satellite imagery or bulk OSM tiles", () => {
    expect(SOURCES["osm-tiles"].bulkOk).toBe(false);
    expect(SOURCES["user-imagery"].commercialOk).toBe(false);
  });
  it("lists each source once with its attribution", () => {
    const c = creditsFor(["osm-vector", "terrarium", "osm-vector"]);
    expect(c.map((x) => x.source)).toEqual(["osm-vector", "terrarium"]);
    expect(creditLine(c)).toContain("© OpenStreetMap contributors, ODbL");
  });
  it("uses the supplier's own words for user imagery", () => {
    const c = creditsFor(["user-imagery"], "Imagery © Acme, licensed");
    expect(c[0]!.text).toBe("Imagery © Acme, licensed");
  });
});

describe("buildPlace", () => {
  it("makes a scene with terrain, buildings, flight and credits", async () => {
    const { scene, texturePng } = await buildPlace(small, deps);
    expect(scene.grid.heights).toHaveLength(33 * 33);
    expect(scene.grid.max).toBeGreaterThan(100);
    expect(scene.buildings.length).toBe(16);
    for (const b of scene.buildings) {
      expect(b.height).toBeGreaterThan(0);
      expect(b.base).toBeGreaterThanOrEqual(scene.grid.min - 1);
      expect(b.base).toBeLessThanOrEqual(scene.grid.max + 1);
    }
    expect(scene.flight.frames).toBe(8 * 24);
    expect(scene.credits.map((c) => c.source).sort())
      .toEqual(["osm-vector", "terrarium"]);
    expect(decodePng(texturePng).width).toBe(1024);
  });
  it("leaves buildings out and skips OSM when not wanted", async () => {
    const { scene } = await buildPlace({ ...small, buildings: false,
      imagery: { kind: "user", path: "x.png", licence: "Mine, 2026" } },
    { fetch: fakeFetch(), textureOut: "g.png" });
    expect(scene.buildings).toHaveLength(0);
    expect(scene.credits.map((c) => c.source)).toEqual(["terrarium",
      "user-imagery"]);
  });
  it("is repeatable", async () => {
    const a = await buildPlace(small, deps);
    const b = await buildPlace(small, deps);
    expect(JSON.stringify(a.scene)).toBe(JSON.stringify(b.scene));
  });
});
