import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { hostTakes, inflightOf, videoGate, VIDEO_INFLIGHT_DEFAULT }
  from "../src/vendor-gate";

const nap = (ms: number) => new Promise((r) => setTimeout(r, ms));

function maker(env: Record<string, string>, seen: { now: number;
  peak: number }) {
  const media = { estimate: async () => ({ ok: true, estimate: {} }),
    generate: async () => {
      seen.peak = Math.max(seen.peak, ++seen.now); await nap(5);
      seen.now--; return { ok: true, result: "ref", actualCost: {} };
    } };
  return hostTakes({ on: true, media: media as never, client: "acme-co",
    sheetFor: async () => "sheet", fetchTo: async () => undefined }, env);
}

const req = { shot: { id: "s1", model: "m", route: { route: "fal" } },
  clip: 0, take: 1, width: 1, height: 1, seconds: 5, fps: 25 } as never;

describe("the host's vendor gate (W-CAPACITY round 2)", () => {
  it("reads calls in flight from the environment, 10 when unsafe", () => {
    expect(inflightOf({})).toBe(VIDEO_INFLIGHT_DEFAULT);
    expect(VIDEO_INFLIGHT_DEFAULT).toBe(10);
    expect(inflightOf({ MARKETING_VIDEO_INFLIGHT: "20" })).toBe(20);
    for (const bad of ["0", "-3", "abc", "2.5", "", "999", "1e3"]) {
      expect(inflightOf({ MARKETING_VIDEO_INFLIGHT: bad })).toBe(10);
    }
  });

  it("one gate a size for the whole process", () => {
    const a = videoGate({ MARKETING_VIDEO_INFLIGHT: "4" });
    expect(videoGate({ MARKETING_VIDEO_INFLIGHT: "4" })).toBe(a);
    expect(videoGate({})).not.toBe(a);
  });

  it("two makers (two clients) share the one limit", async () => {
    const seen = { now: 0, peak: 0 };
    const env = { MARKETING_VIDEO_INFLIGHT: "3" };
    const a = maker(env, seen), b = maker(env, seen);
    await Promise.all(Array.from({ length: 14 }, (_, i) =>
      (i % 2 ? a : b).generate(req, "/tmp")));
    expect(seen.peak).toBeLessThanOrEqual(3);
    expect(seen.peak).toBeGreaterThan(1);
  });

  it("the default holds 10 at most", async () => {
    const seen = { now: 0, peak: 0 };
    const m = maker({}, seen);
    await Promise.all(Array.from({ length: 40 }, () =>
      m.generate(req, "/tmp")));
    expect(seen.peak).toBeLessThanOrEqual(10);
    expect(seen.peak).toBeGreaterThan(1);
  });

  it("the orchestrator's bound is the month's, not 100", () => {
    const src = fs.readFileSync(new URL("../src/services.ts",
      import.meta.url), "utf8");
    expect(src).toContain("maxRuns: MONTH_MAX_RUNS");
    expect(src).not.toMatch(/maxRuns: 100/);
  });
});
