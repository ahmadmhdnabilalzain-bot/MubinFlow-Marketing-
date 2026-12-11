import { describe, expect, it } from "vitest";
import { footprints, resolveHeight, signedArea } from "./footprints";
import { frameFor } from "./geo";
import { BOX, OVERPASS_JSON } from "./fixtures";
import { overpassQuery, parseOverpass, queryOverpass } from "./osm";

describe("osm", () => {
  it("asks for buildings, roads, water and land use in the box", () => {
    const q = overpassQuery(BOX);
    expect(q).toContain('way["building"](24.4,55.4,24.6,55.6)');
    expect(q).toContain("out geom");
    expect(q.startsWith("[out:json]")).toBe(true);
  });
  it("sorts ways into layers and ignores nodes", () => {
    const d = parseOverpass(OVERPASS_JSON);
    expect([d.buildings.length, d.roads.length, d.water.length,
      d.land.length]).toEqual([3, 1, 1, 0]);
  });
  it("falls over to the next mirror and reports every failure", async () => {
    const seen: string[] = [];
    const post = async (u: string) => {
      seen.push(u);
      if (u.includes("a.")) throw new Error("overpass 429");
      if (u.includes("b.")) return "<html>runtime error</html>";
      return OVERPASS_JSON;
    };
    const ok = await queryOverpass(BOX, post, ["https://a.x/i",
      "https://b.x/i", "https://c.x/i"]);
    expect(ok).toBe(OVERPASS_JSON);
    expect(seen).toHaveLength(3);
    await expect(queryOverpass(BOX, post, ["https://a.x/i",
      "https://b.x/i"])).rejects.toThrow(/429.*not JSON/s);
  });
  it("resolves heights from tag, levels, or a default", () => {
    expect(resolveHeight({ height: "42,5" })).toEqual({ h: 42.5,
      src: "height-tag" });
    expect(resolveHeight({ "building:levels": "10" }).h).toBeCloseTo(33);
    expect(resolveHeight({ height: "tall", "building:levels": "x" }).src)
      .toBe("default");
  });
  it("makes counter-clockwise footprints and drops slivers", () => {
    const d = parseOverpass(OVERPASS_JSON);
    const fp = footprints(d.buildings, frameFor(BOX));
    expect(fp.map((f) => f.id)).toEqual([1, 2]);
    for (const f of fp) expect(signedArea(f.ring)).toBeGreaterThan(0);
    expect(fp[0]!.ring).toHaveLength(4);
    expect(fp[0]!.height).toBe(42.5);
  });
});
