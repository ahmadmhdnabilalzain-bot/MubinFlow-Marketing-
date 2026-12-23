import { describe, expect, it } from "vitest";
import {
  marketingUgcAcceptClock, marketingUgcDeliverClock,
} from "../../src/marketing/ugc-clocks";
import { marketingUgcSilent } from "../../src/marketing/ugc-rules";
import { marketingBackSchedule }
  from "../../src/marketing/schedule-back";
import { marketingBuildItems } from "../../src/marketing/agency-items";
import {
  marketingAgencyUtilisation, marketingUtilisation,
} from "../../src/marketing/agency-load";
import { marketingFlowFigures } from "../../src/marketing/agency-flow";
import { marketingWeekBehind } from "../../src/marketing/figures-path";

describe("the creator clocks count Dubai days", () => {
  // 20:30 UTC on Thursday is already Friday in Dubai.
  const offeredAt = "2026-12-10T20:30:00.000Z";
  it("does not warn a day early", () => {
    // Friday, Monday, Tuesday: two working days after Friday.
    expect(marketingUgcAcceptClock({ offeredAt, earlierStrikes: 0,
      now: "2026-12-15T08:00:00.000Z" }).action).toBe("wait");
    expect(marketingUgcSilent({ acceptedAt: offeredAt,
      now: "2026-12-15T08:00:00.000Z" })).toBe(false);
    expect(marketingUgcSilent({ acceptedAt: offeredAt,
      now: "2026-12-16T08:00:00.000Z" })).toBe(true);
  });
  it("still takes a plain date as it is", () => {
    expect(marketingUgcDeliverClock({ startedAt: "2026-12-07",
      now: "2026-12-15", earlierStrikes: 0 }).action).toBe("next-creator");
  });
});

describe("a milestone", () => {
  it("starts and ends on one day, never after the due date", () => {
    const p = marketingBackSchedule({ due: "2026-12-18", tasks: [
      { id: "build", days: 3, after: [] },
      { id: "live", days: 0, after: ["build"] }] });
    if (!p.ok) throw new Error(p.message);
    const m = p.placed.find((x) => x.id === "live")!;
    expect([m.start, m.end]).toEqual(["2026-12-18", "2026-12-18"]);
    expect(m.latestStart).toBe(m.latestEnd);
  });
});

const move = (n: number, taskId: string, from: string, to: string,
  timestamp: string, owner = "copywriter") =>
  ({ n, taskId, owner, from, to, timestamp });
const items = (moves: ReturnType<typeof move>[],
  releases?: Map<string, string>) => {
  const r = marketingBuildItems(moves, releases);
  if (!r.ok) throw new Error(r.message);
  return r.items;
};

describe("agency load", () => {
  const span = { from: "2026-12-07 09:00", to: "2026-12-07 19:00" };
  const open = items([move(1, "a", "queued", "in-progress",
    "2026-12-07 09:00")]);
  it("counts work still in progress up to the period's end", () => {
    const r = marketingUtilisation({ items: open, ...span,
      availableHours: { copywriter: 10 } });
    expect(r.ok && r.rows[0]!.busyHours).toBe(10);
  });
  it("closes the span at a release the audit trail holds", () => {
    const done = items([move(1, "a", "queued", "in-progress",
      "2026-12-07 09:00")],
    new Map([["a", "2026-12-07T09:00:00.000Z"]]));
    const r = marketingUtilisation({ items: done, ...span,
      availableHours: { copywriter: 10 } });
    expect(r.ok && r.rows[0]!.busyHours).toBe(4);
  });
  it("counts the hours of someone with nothing in progress", () => {
    const r = marketingUtilisation({ items: open, ...span,
      availableHours: { copywriter: 10, designer: 10 } });
    if (!r.ok) throw new Error(r.message);
    expect(marketingAgencyUtilisation(r.rows)).toBe(50);
  });
});

describe("the release queue of a past period", () => {
  it("holds what was released only after the period", () => {
    const f = marketingFlowFigures({ from: "2026-12-07",
      to: "2026-12-11", items: items([
        move(1, "a", "queued", "in-progress", "2026-12-07 09:00"),
        move(2, "a", "in-review", "signed-off", "2026-12-08 09:00"),
        move(3, "a", "signed-off", "delivered", "2026-12-15 09:00")]) });
    expect(f.ok && [f.queued, f.releaseQueueAge]).toEqual([1, 3]);
  });
});

describe("a week that began before the targets did", () => {
  it("is read without failing", () => {
    const row = { measure: "reach", baseline: { value: 100 },
      low: { d30: 110, d60: 120, d90: 130 } } as never;
    const days = ["2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04"];
    const read = days.map((day) => ({ day, state: "read" as const,
      figures: { reach: 1 } }));
    expect(marketingWeekBehind(row, "2026-12-10", days, read).behind)
      .toBeNull();
  });
});
