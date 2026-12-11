import { describe, expect, it } from "vitest";
import { planFlight, minClearance } from "./drone";
import { fetchHeightGrid } from "./elevation";
import { BOX, fakeFetch } from "./fixtures";
import type { FlightSpec } from "./place-spec";

const base: FlightSpec = { kind: "reveal", altitude: 200, seconds: 4,
  fps: 12, clearance: 50, lookAhead: 0.15 };

describe("drone paths", () => {
  it("makes one key per frame and stays clear of the ground", async () => {
    const g = await fetchHeightGrid(BOX, 33, 33, fakeFetch());
    for (const kind of ["reveal", "line", "orbit", "spiral"] as const) {
      const p = planFlight(g, { ...base, kind }, 1.5);
      expect(p.frames).toBe(48);
      expect(p.keys).toHaveLength(48);
      expect(p.keys[0]!.frame).toBe(1);
      expect(minClearance(p, g, 1.5)).toBeGreaterThanOrEqual(49.9);
    }
  });
  it("stays above the tallest building plus clearance", async () => {
    const g = await fetchHeightGrid(BOX, 33, 33, fakeFetch());
    const p = planFlight(g, base, 1, 900);
    for (const k of p.keys) expect(k.pos[2]).toBeGreaterThanOrEqual(950);
  });
  it("looks at the focus point during a reveal and orbit", async () => {
    const g = await fetchHeightGrid(BOX, 33, 33, fakeFetch());
    const f = { ...base, focus: { lon: 55.55, lat: 24.45 } };
    for (const kind of ["reveal", "orbit"] as const) {
      const p = planFlight(g, { ...f, kind });
      const t = p.keys.map((k) => k.target.slice(0, 2).join());
      expect(new Set(t).size).toBe(1);
    }
    const line = planFlight(g, { ...f, kind: "line" });
    const n = new Set(line.keys.map((k) => k.target.join())).size;
    expect(n).toBeGreaterThan(5);
  });
  it("moves smoothly: no jump bigger than a tenth of the path", async () => {
    const g = await fetchHeightGrid(BOX, 33, 33, fakeFetch());
    const p = planFlight(g, { ...base, kind: "orbit", seconds: 10 });
    let total = 0, big = 0;
    const d = p.keys.slice(1).map((k, i) => Math.hypot(
      k.pos[0] - p.keys[i]!.pos[0], k.pos[1] - p.keys[i]!.pos[1],
      k.pos[2] - p.keys[i]!.pos[2]));
    for (const s of d) { total += s; big = Math.max(big, s); }
    expect(big).toBeLessThan(total / 10);
  });
});
