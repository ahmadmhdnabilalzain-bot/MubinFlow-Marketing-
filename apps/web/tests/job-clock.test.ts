import { describe, expect, it } from "vitest";
import { STAGE_MINUTES, clockOf, minutesWords } from "../src/lib/job-clock";
import { SEED_MINUTES } from
  "../../../packages/worker-service/src/step-times";
import type { StageFacts } from "../src/lib/job-stage";

const F: StageFacts = { paid: true, documentsIn: true, built: false,
  checked: false, live: false };

describe("the progress maths", () => {
  it("counts stages done of total and the minutes left", () => {
    const a = clockOf({ ...F, documentsIn: false });
    expect([a.done, a.total, a.current, a.left]).toEqual(
      [1, 6, "designing", 64]);
    const b = clockOf(F);
    expect([b.done, b.current, b.left]).toEqual([2, "building", 20]);
    const c = clockOf({ ...F, built: true });
    expect([c.done, c.current, c.left]).toEqual([3, "checking", 5]);
  });
  it("takes the time spent in the current stage off what is left", () => {
    const p = clockOf(F, { since: "2026-12-21T10:00:00Z",
      now: "2026-12-21T10:10:00Z" });
    expect(p.left).toBe(10);
    expect(p.slower).toBe(false);
  });
  it("flags a stage slower than expected, with nothing negative", () => {
    const p = clockOf(F, { since: "2026-12-21T10:00:00Z",
      now: "2026-12-21T10:40:00Z" });
    expect(p.slower).toBe(true);
    expect(p.left).toBe(0);
    expect(p.percent).toBeLessThanOrEqual(100);
  });
  it("is whole when live: 100 per cent, nothing left, not slower", () => {
    const p = clockOf({ ...F, built: true, checked: true, live: true });
    expect([p.percent, p.left, p.slower, p.done]).toEqual(
      [100, 0, false, 6]);
  });
  it("the bar never goes backwards as stages are passed", () => {
    const at = [clockOf({ ...F, documentsIn: false }), clockOf(F),
      clockOf({ ...F, built: true }), clockOf({ ...F, built: true,
        checked: true })].map((p) => p.percent);
    expect([...at].sort((x, y) => x - y)).toEqual(at);
  });
  it("splits minutes into hours and minutes", () => {
    expect(minutesWords(95)).toEqual({ hours: 1, minutes: 35 });
    expect(minutesWords(0)).toEqual({ hours: 0, minutes: 0 });
  });
});

describe("the stage table is the worker's measured step table", () => {
  const sum = (...s: string[]) => s.reduce((n, x) => n + SEED_MINUTES[x]!, 0);
  it("keeps the sums equal, and 30 to 60 minutes after the concept", () => {
    expect(STAGE_MINUTES.designing).toBe(sum("council-record",
      "website-concept", "concept-preview", "website-concept-pictures",
      "website-visuals", "website-design", "website-motion"));
    expect(STAGE_MINUTES.building).toBe(SEED_MINUTES["website-build"]);
    const total = sum("website-visuals", "website-design",
      "website-motion", "website-build");
    expect(total).toBeGreaterThanOrEqual(30);
    expect(total).toBeLessThanOrEqual(60);
  });
});
