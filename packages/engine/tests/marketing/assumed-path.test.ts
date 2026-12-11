import { describe, expect, it } from "vitest";
import {
  marketingAssumptionReopens, marketingBriefAsks, marketingBriefAssumed,
  marketingBriefReview, marketingNextSteps, marketingProvisionalFor,
  marketingReadField, marketingShowField, marketingStockHolds,
  marketingWaitsFor,
} from "../../src/marketing";
import { docOf, facts } from "./e4-kit";

/* A truthful brief with no baseline, target, date or budget: the work
 * goes on, on assumptions the client is asked to confirm. */
const G = "goalTargetCeilingLeadDefinition";
const MARK = { basis: "Benchmark for baby-product stores, UAE",
  source: "skills/measurement/benchmarks.md", date: "2026-12-01" };
const ASSUMED = (v: unknown) => ({ assumed: v, ...MARK });
const ASK = (what: string) => ({ notKnown: what, askedOf: "the owner" });
const body = (over: Record<string, unknown> = {}) => ({
  snapshot: { tradeName: "Little Nest" },
  [G]: { metric: "orders", baselineValue: ASSUMED(40),
    targetValue: ASSUMED(60), targetDate: ASSUMED("2027-06-30"),
    costCeiling: ASSUMED("90.00") },
  budget: { mediaMonthly: ASSUMED("9000.00"),
    platformPayer: "client-card" },
  offerAndSalesProcess: { heroStock: [{ product: "Infant sleep basket",
    inStock: false, source: "stock sheet", date: "2026-12-10" }] },
  questionsForClient: { notApplicable: "complete" },
  ...over,
});
const assumed = marketingBriefAssumed(body()).map((a) => a.field);

describe("an assumed value is graded and shown as assumed", () => {
  it("finds every assumed field, with basis, source and date", () => {
    const a = marketingBriefAssumed(body());
    expect(a.map((x) => x.field)).toEqual(expect.arrayContaining([
      `${G}.baselineValue`, `${G}.targetValue`, `${G}.targetDate`,
      `${G}.costCeiling`, "budget.mediaMonthly"]));
    expect(a[0]).toMatchObject({ basis: MARK.basis, source: MARK.source,
      date: MARK.date });
  });
  it("is not a not known, so it asks nothing and holds nothing", () => {
    expect(marketingBriefAsks(body())).toEqual([]);
    expect(marketingWaitsFor("measurement-plan", [])).toEqual([]);
  });
  it("reads as assumed, never as the client's word", () => {
    const r = marketingReadField(body(), "budget.mediaMonthly");
    expect(r.grade).toBe("assumed");
    const shown = marketingShowField(r);
    expect(shown).toContain("assumed");
    expect(shown).toContain("9000.00");
    expect(shown).toContain(MARK.source);
    expect(marketingReadField(body(), "budget.platformPayer").grade)
      .toBe("stated");
    expect(marketingReadField({ a: ASK("x") }, "a").grade)
      .toBe("not-known");
    expect(marketingShowField(marketingReadField({}, "z"))).toContain("not");
  });
  it("is not returned as an unsourced value", () => {
    const r = marketingBriefReview({ cameBy: "self-serve", body: body(),
      stated: "", observed: "A baby store" });
    expect(r).toMatchObject({ ok: true });
  });
  it("is shown beside the standing, not hidden in it", () => {
    const r = marketingBriefReview({ cameBy: "self-serve", body: body(),
      stated: "", observed: "A baby store" });
    expect(r.ok && r.standing.assumed?.map((a) => a.field))
      .toContain("budget.mediaMonthly");
    const none = marketingBriefReview({ cameBy: "self-serve",
      body: { a: 1, questionsForClient: { notApplicable: "x" } },
      stated: "", observed: "" });
    expect(none.ok && "assumed" in none.standing).toBe(false);
  });
  it("is returned for a proposal client, whose terms are fixed", () => {
    const r = marketingBriefReview({ cameBy: "proposal", body: body(),
      stated: "", observed: "" });
    expect(r.ok).toBe(false);
  });
});

describe("what rests on an assumption", () => {
  it("names the assumed fields each document rests on", () => {
    expect(marketingProvisionalFor("measurement-plan", assumed))
      .toEqual(expect.arrayContaining([`${G}.baselineValue`,
        `${G}.targetValue`]));
    expect(marketingProvisionalFor("budget-allocation", assumed))
      .toContain("budget.mediaMonthly");
    expect(marketingProvisionalFor("client-brief", assumed)).toEqual([]);
  });
});

describe("the work goes on, provisional, and is not released", () => {
  const later = [
    docOf("client-brief", { status: "signed-off", clientApproved: true }),
    docOf("access-checklist", { status: "signed-off" }),
    docOf("agency-recommendation", { status: "signed-off",
      clientApproved: true })];
  const run = (have = later, over = {}) => {
    const r = marketingNextSteps(have, facts({ briefAssumed: assumed,
      ...over }));
    if (!r.ok) throw new Error(r.message);
    return r;
  };
  it("starts the measurement plan, marked provisional", () => {
    const s = run().steps.find((x) => x.artifact === "measurement-plan"
      && x.kind === "start");
    expect(s?.provisional).toEqual(expect.arrayContaining([
      `${G}.baselineValue`]));
  });
  it("holds the release of a provisional strategy, naming the fields", () => {
    const have = [...later, docOf("marketing-strategy",
      { status: "signed-off", clientApproved: true,
        provisional: assumed } as never)];
    const r = run(have);
    expect(r.steps.some((x) => x.artifact === "marketing-strategy"
      && ["release", "client-approve"].includes(x.kind))).toBe(false);
    const b = r.blocked.find((x) => x.artifact === "marketing-strategy");
    expect(b?.why).toContain("Provisional");
    expect(b?.fields).toEqual(expect.arrayContaining([
      `${G}.targetValue`]));
  });
  it("opens the release once the assumptions are confirmed", () => {
    const have = [...later, docOf("budget-allocation",
      { status: "signed-off", clientApproved: true } as never)];
    const r = marketingNextSteps(have, facts({ briefAssumed: [] }));
    if (!r.ok) throw new Error(r.message);
    expect(r.steps.some((x) => x.artifact === "budget-allocation"
      && x.kind === "release")).toBe(true);
  });
  it("makes the document again when its assumption is answered", () => {
    const have = [...later, docOf("marketing-strategy",
      { status: "signed-off", clientApproved: true,
        provisional: [`${G}.targetValue`] } as never)];
    const r = marketingNextSteps(have, facts({ briefAssumed: [] }));
    if (!r.ok) throw new Error(r.message);
    expect(r.steps).toContainEqual(expect.objectContaining({
      kind: "start", artifact: "marketing-strategy", version: 2 }));
  });
});

describe("a confirmation re-opens what rests on it", () => {
  it("names the documents on a confirmed or replaced assumption", () => {
    const after = body({ budget: { mediaMonthly: "12000.00",
      platformPayer: "client-card" } });
    const r = marketingAssumptionReopens(body(), after,
      ["budget-allocation", "measurement-plan", "marketing-strategy"]);
    expect(r.map((x) => x.artifact)).toEqual(["budget-allocation"]);
    expect(r[0]?.fields).toEqual(["budget.mediaMonthly"]);
  });
  it("re-opens on a replaced assumption, not on the same one", () => {
    const same = marketingAssumptionReopens(body(), body(), [
      "budget-allocation"]);
    expect(same).toEqual([]);
    const other = body({ budget: { mediaMonthly: {
      assumed: "7000.00", ...MARK, basis: "A lower benchmark" },
    platformPayer: "client-card" } });
    expect(marketingAssumptionReopens(body(), other, ["budget-allocation"]))
      .toHaveLength(1);
  });
});

describe("stock holds the plan and the build", () => {
  it("holds a promoted product that is out of stock", () => {
    expect(marketingStockHolds(body(), ["Infant sleep basket"]))
      .toEqual([{ product: "Infant sleep basket", why: "out-of-stock" }]);
  });
  it("holds a product the stock record does not name", () => {
    expect(marketingStockHolds(body(), ["Muslin set"]))
      .toEqual([{ product: "Muslin set", why: "not-on-record" }]);
  });
  it("holds nothing for a product in stock or a service business", () => {
    const inStock = body({ offerAndSalesProcess: { heroStock: [{
      product: "infant sleep basket ", inStock: true, source: "s",
      date: "2026-12-10" }] } });
    expect(marketingStockHolds(inStock, ["Infant sleep basket"])).toEqual([]);
    const none = body({ offerAndSalesProcess: {
      heroStock: { notApplicable: "Services only" } } });
    expect(marketingStockHolds(none, ["A visit"])).toEqual([]);
    expect(marketingStockHolds(body(), [])).toEqual([]);
  });
  it("holds paid-media-plan and campaign-build, with the reason", () => {
    const have = [docOf("client-brief", { status: "signed-off",
      clientApproved: true }),
    docOf("paid-media-plan", { status: "signed-off", clientApproved: true }),
    docOf("campaign-build", { status: "draft" })];
    const r = marketingNextSteps(have, facts({ stockHolds: [
      { product: "Infant sleep basket", why: "out-of-stock" }] }));
    if (!r.ok) throw new Error(r.message);
    for (const id of ["paid-media-plan", "campaign-build"]) {
      expect(r.steps.some((x) => x.artifact === id), id).toBe(false);
      expect(r.blocked.find((x) => x.artifact === id)?.why)
        .toContain("out of stock");
    }
  });
});
