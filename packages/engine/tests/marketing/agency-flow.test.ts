import { describe, expect, it } from "vitest";
import type { MarketingAuditEntry } from "@payroll/contract";
import {
  marketingAuditReleases, marketingBuildItems, marketingFlowFigures,
  marketingJoinTaskLog, marketingMedian, marketingPercentile,
  marketingUtilisation, marketingAgencyUtilisation,
} from "../../src/marketing";
import { twelve } from "./agency-kit";

const items = () => {
  const r = marketingBuildItems(twelve());
  if (!r.ok) throw new Error(r.message);
  return r.items;
};

describe("statistics", () => {
  it("takes the nearest-rank percentile and the median", () => {
    const v = [9, 1, 4, 7, 3];
    expect(marketingPercentile(v, 0.85)).toBe(9);
    expect(marketingPercentile(v, 0.5)).toBe(4);
    expect(marketingMedian(v)).toBe(4);
    expect(marketingMedian([1, 2, 3, 4])).toBe(2.5);
    expect(marketingPercentile([], 0.5)).toBeNull();
    expect(marketingPercentile(v, 0)).toBeNull();
  });
});

describe("items from the task log", () => {
  it("reads created, started, review, done and rework", () => {
    const t3 = items().find((i) => i.id === "t3")!;
    expect(t3.created).toBe("2026-12-02 08:00");
    expect(t3.started).toBe("2026-12-03 09:00");
    expect(t3.reviewIn).toBe("2026-12-04 09:00");
    expect(t3.done).toBe("2026-12-08 11:00");
    expect(t3.rework).toBe(true);
    expect(items().find((i) => i.id === "t12")!.done).toBeUndefined();
  });
  it("refuses a bad or out-of-order time", () => {
    const m = twelve();
    expect(marketingBuildItems([{ ...m[0]!, timestamp: "tomorrow" }]).ok)
      .toBe(false);
    const swapped = [m[1]!, { ...m[0]!, n: 2 }];
    const r = marketingBuildItems(swapped);
    expect(!r.ok && r.code).toBe("out-of-order");
  });
  it("joins the two tables of a task log, or says they differ", () => {
    const row = { n: 1, taskId: "t", owner: "a", from: "queued",
      to: "in-progress" };
    const t = { n: 1, timestamp: "2026-12-01 09:00", reason: null };
    expect(marketingJoinTaskLog({ rows: { moves: [row],
      times: [t] } })![0]!.timestamp).toBe("2026-12-01 09:00");
    expect(marketingJoinTaskLog({ rows: { moves: [row], times: [] } }))
      .toBeNull();
  });
  it("takes a missing delivery from the audit release", () => {
    const entry = { kind: "release", refersTo: ["t12"],
      at: "2026-12-10T06:00:00Z" } as MarketingAuditEntry;
    const rel = marketingAuditReleases([entry]);
    expect(rel.get("t12")).toBe("2026-12-10T06:00:00Z");
    const r = marketingBuildItems(twelve(), rel);
    const t12 = r.ok && r.items.find((i) => i.id === "t12")!;
    expect(t12 && t12.done).toBe("2026-12-10 10:00");
  });
});

describe("flow figures", () => {
  const f = () => {
    const r = marketingFlowFigures({ items: items(), from: "2026-11-30",
      to: "2026-12-11" });
    if (!("finished" in r)) throw new Error("refused");
    return r;
  };
  it("counts finished items and rework from the log", () => {
    const r = f();
    // 2 and 3 December are National Day: eight working days of ten.
    expect(r.workingDays).toBe(8);
    expect(r.finished).toBe(11);
    expect(r.enteredReview).toBe(12);
    expect(r.reworked).toBe(2);
    expect(r.reworkRate).toBe(16.7);
    expect(r.firstPassYield).toBe(83.3);
    expect(r.firstAttemptShare).toBe(81.8);
    expect(r.throughputPerWeek).toBe(6.9);
  });
  it("gives lead and cycle figures only from ten items", () => {
    const r = f();
    expect(r.leadTime.enough).toBe(true);
    expect(r.leadTime.n).toBe(11);
    const small = marketingFlowFigures({ items: items().slice(0, 5),
      from: "2026-11-30", to: "2026-12-11" });
    expect("leadTime" in small && small.leadTime.enough).toBe(false);
  });
  it("has the Little's Law sides and an open item in WIP", () => {
    const r = f();
    expect(r.littles.wip).toBe(r.wip);
    expect(r.littles.throughputTimesLeadTime).toBeGreaterThan(0);
    expect(r.wip).toBeGreaterThan(0);
  });
  it("refuses a period in the wrong order", () => {
    const r = marketingFlowFigures({ items: [], from: "2026-12-11",
      to: "2026-12-01" });
    expect("code" in r && r.code).toBe("bad-period");
  });
  it("counts the release queue age of signed-off, undelivered work", () => {
    const moves = twelve().filter((m) => m.to !== "delivered"
      || m.taskId !== "t10");
    const b = marketingBuildItems(moves);
    const r = b.ok && marketingFlowFigures({ items: b.items,
      from: "2026-11-30", to: "2026-12-11" });
    expect(r && "queued" in r && r.queued).toBe(1);
    expect(r && "releaseQueueAge" in r && r.releaseQueueAge).toBe(1);
  });
});

describe("utilisation", () => {
  it("merges overlaps and flags a load above 80 per cent", () => {
    const r = marketingUtilisation({ items: items(),
      from: "2026-11-30 00:00", to: "2026-12-11 23:00",
      availableHours: { copywriter: 200 } });
    if (!r.ok) throw new Error(r.message);
    const row = r.rows[0]!;
    expect(row.owner).toBe("copywriter");
    // One run of spans from 12-01 09:00 to 12-08 15:00: 174 hours.
    expect(row.busyHours).toBe(174);
    expect(row.load).toBe(87);
    expect(row.needsDecision).toBe(true);
    expect(marketingAgencyUtilisation(r.rows)).toBe(row.load);
    const slack = marketingUtilisation({ items: items(),
      from: "2026-11-30 00:00", to: "2026-12-11 23:00",
      availableHours: { copywriter: 400 } });
    expect(slack.ok && slack.rows[0]!.needsDecision).toBe(false);
  });
  it("refuses an owner with no hours, and a bad period", () => {
    const a = marketingUtilisation({ items: items(), availableHours: {},
      from: "2026-11-30 00:00", to: "2026-12-11 23:00" });
    expect(!a.ok && a.code).toBe("no-hours");
    const b = marketingUtilisation({ items: [], availableHours: {},
      from: "x", to: "y" });
    expect(!b.ok && b.code).toBe("bad-period");
  });
});
