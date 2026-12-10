import { describe, expect, it } from "vitest";
import {
  marketingBuildItems, marketingCheckOpsReview, marketingCheckScorecard,
  marketingFlowFigures, marketingMargins, marketingUtilisation,
} from "../../src/marketing";
import type { MarketingAgencyFigures } from "../../src/marketing";
import { twelve } from "./agency-kit";

function figures(): MarketingAgencyFigures {
  const b = marketingBuildItems(twelve());
  if (!b.ok) throw new Error("items");
  const flow = marketingFlowFigures({ items: b.items, from: "2026-11-30",
    to: "2026-12-11" });
  const load = marketingUtilisation({ items: b.items,
    from: "2026-11-30 00:00", to: "2026-12-11 23:00",
    availableHours: { copywriter: 200 } });
  const margins = marketingMargins({ costs: [], sales: [
    { piece: "p1", client: "acme", price: "100.00" }] });
  if (!("finished" in flow) || !load.ok || !margins.ok) throw new Error("x");
  return { flow, load: load.rows, margins };
}
const m = (value: number, unit = "percent") => ({ value, unit });
const row = (metric: string, value: number, n: number) => ({ metric,
  value: m(value, "days"), n, median: null, p85: null, previous: null,
  change: null, target: m(1, "days") });

const ops = (f: MarketingAgencyFigures, over: object = {}) => ({
  metrics: { rows: [
    row("wip", f.flow.wip, f.flow.finished),
    row("rework-rate", f.flow.reworkRate!, f.flow.enteredReview),
    row("flow-efficiency", 30, 11)] },
  logAndMethod: { workings: { littlesLaw: { itemsInSystem: f.flow.wip,
    throughputTimesLeadTime: f.flow.littles.throughputTimesLeadTime } } },
  workloadAndCapacity: { rows: [{ person: "copywriter", load: m(87) }] },
  qualityAndCost: { marginPerClient: [
    { client: "acme", margin: m(100) }] },
  ...over }) as never;

describe("ops-review check", () => {
  it("passes when every written figure matches", () => {
    const f = figures();
    const r = marketingCheckOpsReview(ops(f), f);
    expect(r.differs).toEqual([]);
    expect(r.same).toBe(true);
    expect(r.skipped).toEqual(["metrics.flow-efficiency.value"]);
  });
  it("names each figure that differs, with both values", () => {
    const f = figures();
    const doc = ops(f, { workloadAndCapacity: { rows: [
      { person: "copywriter", load: m(60) }] } });
    const r = marketingCheckOpsReview(doc, f);
    expect(r.same).toBe(false);
    expect(r.differs).toEqual([{ document: "ops-review",
      figure: "workload.copywriter.load", written: 60, computed: 87 }]);
  });
  it("calls a figure wrong when code has none to compare it with", () => {
    const f = figures();
    const doc = ops(f, { qualityAndCost: { marginPerClient: [
      { client: "nobody", margin: m(10) }] } });
    const r = marketingCheckOpsReview(doc, f);
    expect(r.differs[0]).toMatchObject({
      figure: "marginPerClient.nobody", computed: null });
  });
  it("does not treat a not-known cell as a match or a miss", () => {
    const f = figures();
    const doc = ops(f, { metrics: { rows: [{ ...row("wip", 0, 0),
      value: { notKnown: "no log" } }] } });
    const r = marketingCheckOpsReview(doc, f);
    expect(r.skipped).toContain("metrics.wip.value");
  });
  it("is not a pass when nothing was compared", () => {
    const f = figures();
    const doc = { metrics: { rows: [] }, logAndMethod: { workings: {
      littlesLaw: { itemsInSystem: 0, throughputTimesLeadTime: 0 } } },
    workloadAndCapacity: { rows: [] },
    qualityAndCost: { marginPerClient: { notKnown: "x" } } } as never;
    const r = marketingCheckOpsReview(doc, { ...f,
      flow: { ...f.flow, littles: { wip: 0, throughputTimesLeadTime: 0 } } });
    expect(r.compared).toBe(2);
    expect(r.same).toBe(true);
  });
});

describe("agency-scorecard check", () => {
  const doc = (f: MarketingAgencyFigures, over: object = {}) => ({
    headline: [
      { metric: "utilisation", now: m(87) },
      { metric: "first-time-approval", now: m(f.flow.firstAttemptShare!) },
      { metric: "revenue", now: "100.00" },
      { metric: "cash-months", now: m(3, "months") }],
    money: { deliveryMargin: { month: m(100) },
      revenue: { fees: "60.00", project: "40.00", passThrough: "0.00" } },
    delivery: { firstTimeApproval: m(f.flow.firstAttemptShare!) },
    peopleAndCapacity: { utilisation: [
      { role: "copywriter", kind: "agent", percent: m(87) },
      { role: "designer", kind: "agent", percent: m(50) }] },
    ...over }) as never;
  it("passes a matching scorecard and lists what it did not check", () => {
    const f = figures();
    const r = marketingCheckScorecard(doc(f), f);
    expect(r.differs).toEqual([]);
    expect(r.skipped).toEqual(["utilisation.designer"]);
  });
  it("names the figures that differ", () => {
    const f = figures();
    const r = marketingCheckScorecard(doc(f, {
      delivery: { firstTimeApproval: m(99) } }), f);
    expect(r.differs.map((d) => d.figure)).toEqual(
      ["delivery.firstTimeApproval"]);
    expect(r.differs[0]!.computed).toBe(f.flow.firstAttemptShare);
  });
});
