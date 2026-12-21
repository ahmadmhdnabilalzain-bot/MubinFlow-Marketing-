import { describe, expect, it } from "vitest";
import { STAGE_MINUTES, clockOf, minutesWords } from "../src/lib/job-clock";
import { SEED_MINUTES } from
  "../../../packages/worker-service/src/step-times";
import type { StageFacts } from "../src/lib/job-stage";

const F: StageFacts = { paid: true, documentsIn: true, built: false,
  checked: false, live: false };
const F2: StageFacts = { ...F, documentsIn: false };

describe("the progress maths", () => {
  it("counts stages done of total and the minutes left", () => {
    const a = clockOf({ ...F, documentsIn: false });
    expect([a.done, a.total, a.current, a.left]).toEqual(
      [1, 6, "designing", 64]);
    const b = clockOf(F);
    expect([b.done, b.current, b.left]).toEqual([2, "building", 43]);
    const c = clockOf({ ...F, built: true });
    expect([c.done, c.current, c.left]).toEqual([3, "checking", 5]);
  });
  it("takes the time spent in the current stage off what is left", () => {
    const p = clockOf(F, { since: "2026-12-21T10:00:00Z",
      now: "2026-12-21T10:10:00Z" });
    expect(p.left).toBe(33);
    expect(p.slower).toBe(false);
  });
  it("flags a stage slower than expected, with nothing negative", () => {
    const p = clockOf(F, { since: "2026-12-21T10:00:00Z",
      now: "2026-12-21T10:40:00Z" });
    expect(p.slower).toBe(true);
    expect(p.left).toBe(3);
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
  it("never fills the bar past the steps it counts", () => {
    const at = [F2, F, { ...F, built: true },
      { ...F, built: true, checked: true }];
    for (const f of at) {
      const p = clockOf(f);
      expect(p.percent).toBe(Math.round(100 * p.done / p.total));
    }
  });
  it("moves inside a step but stays short of the next count", () => {
    const p = clockOf(F, { since: "2026-12-21T10:00:00Z",
      now: "2026-12-21T12:00:00Z" });
    expect(p.percent).toBeGreaterThan(Math.round(100 * 2 / 6));
    expect(p.percent).toBeLessThan(Math.round(100 * 3 / 6));
  });
  it("splits minutes into hours and minutes", () => {
    expect(minutesWords(95)).toEqual({ hours: 1, minutes: 35 });
    expect(minutesWords(0)).toEqual({ hours: 0, minutes: 0 });
  });
});

describe("the order job's own clock wins", () => {
  const building = { ...F, buildStarted: true };
  it("calls what follows a concept the build, with the minutes left",
    () => {
      const p = clockOf(building, { order: { waiting: false, left: 30,
        slower: false } });
      expect([p.current, p.left, p.waiting]).toEqual(
        ["building", 35, false]);
    });
  it("says it is the client's turn and counts no wait", () => {
    const p = clockOf(building, { order: { waiting: true, left: 38,
      slower: false } });
    expect(p.waiting).toBe(true);
  });
  it("carries the order's slower flag", () => {
    const p = clockOf(building, { order: { waiting: false, left: 0,
      slower: true } });
    expect(p.slower).toBe(true);
  });
  it("moves during the concept steps, not stuck at 0", () => {
    const at = (left: number) => clockOf(F2, { order: { waiting: false,
      left, slower: false } }).percent;
    expect(at(0)).toBeGreaterThan(at(21));
    expect(at(21)).toBeGreaterThanOrEqual(0);
  });
});

describe("the stage table is the worker's measured step table", () => {
  const sum = (...s: string[]) => s.reduce((n, x) => n + SEED_MINUTES[x]!, 0);
  it("keeps the sums equal, and 30 to 60 minutes after the concept", () => {
    expect(STAGE_MINUTES.designing).toBe(sum("council-record",
      "website-concept", "concept-preview", "website-concept-pictures"));
    expect(STAGE_MINUTES.building).toBe(sum("website-visuals",
      "website-design", "website-motion", "website-build"));
    const total = sum("website-visuals", "website-design",
      "website-motion", "website-build");
    expect(total).toBeGreaterThanOrEqual(30);
    expect(total).toBeLessThanOrEqual(60);
  });
});
