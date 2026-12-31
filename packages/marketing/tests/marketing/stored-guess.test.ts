import { MarketingStoredDocument } from "@payroll/contract";
import { describe, expect, it } from "vitest";
import { loadFixture } from "../../../contract/tests/marketing-fixture";
import { marketingUpgradeStored }
  from "../../src/marketing/ports/stored-upgrade";

const MARK = [{ field: "unitEconomics.contributionPerOrder.amount",
  basis: "A benchmark", owner: "performance-lead" }];
const G = "goalTargetCeilingLeadDefinition";
const guess = (assumed: unknown) => ({ assumed, basis: "A benchmark",
  source: "a pack", date: "2026-12-01" });

/** The fixture of a kind, filed, with its old guesses put in. */
function old(kind: string, put: (body: any) => void) {
  const f = loadFixture(kind);
  put(f.body);
  return { client: "demo-bakery", jobNumber: "C-0001-J001",
    envelope: { ...f.envelope, client: "demo-bakery" }, body: f.body };
}
const read = (r: unknown) =>
  marketingUpgradeStored("document", r) as any;
const sound = (r: unknown) =>
  MarketingStoredDocument.safeParse(r).error?.issues ?? [];

describe("a stored document holding a guess", () => {
  it("brief: each field is not given, naming client and order", () => {
    const was = old("client-brief", (b) => {
      b[G].baselineValue = guess(4);
      b.budget.mediaMonthly = guess("5000.00");
    });
    const kept = JSON.stringify(was);
    const now = read(was);
    expect(now.body.budget.mediaMonthly).toEqual({ notKnown:
      "client demo-bakery, order C-0001-J001: the figure "
        + "stored at budget.mediaMonthly was a guess and is not read" });
    expect(now.body[G].baselineValue.notKnown).toContain("baselineValue");
    expect(JSON.stringify(now)).not.toContain("5000.00");
    expect(sound(now)).toEqual([]);
    expect(JSON.stringify(was)).toBe(kept);
  });
  it("margin and pillar baseline: not given", () => {
    const filed = old("budget-allocation", (b) => {
      b.unitEconomics.contributionPerOrder.amount = guess("40.00");
    });
    // as it was filed: monthly, and marked provisional for the guess
    const { clientApproval: _a, release: _r, ...env } = filed.envelope;
    const budget = read({ ...filed, period: "2026-12-01-31d",
      envelope: { ...env, provisional: MARK } });
    expect(budget.body.unitEconomics.contributionPerOrder.amount.notKnown)
      .toContain("contributionPerOrder.amount");
    expect(sound(budget).map((i) => `${i.path}: ${i.message}`))
      .toEqual([]);
    const slate = old("content-pillars", (b) => {
      b.campaignIdeas.ideas[0].baseline = guess({ value: 2,
        unit: "count" });
    });
    const { clientApproval: _c, release: _l, ...open } = slate.envelope;
    const pillars = read({ ...slate, period: "2026-12-01-90d",
      envelope: { ...open, provisional: MARK } });
    expect(pillars.body.campaignIdeas.ideas[0].baseline.notKnown)
      .toContain("ideas.0.baseline");
    expect(sound(pillars)).toEqual([]);
  });
  it.each([
    ["research-dossier", (b: any, v: object) => {
      b.summary.goalArithmetic.monthlyBudget = v; }],
    ["marketing-strategy", (b: any, v: object) => {
      b.budgetAndForecast.contributionPerSale = v; }],
  ])("%s naming the client is read as asking our seat", (kind, put) => {
    const filed = old(kind, (b) => put(b,
      { notKnown: "the books", askedOf: "the owner" }));
    const { clientApproval: _a, release: _r, ...env } = filed.envelope;
    const now = read({ ...filed, envelope: { ...env, provisional: MARK } });
    expect(JSON.stringify(now.body)).toContain(
      '"askedOf":"account-manager"');
    expect(JSON.stringify(now.body)).not.toContain("the owner\"");
  });
  it("leaves a record with no guess, and other kinds, as they are", () => {
    const fine = old("client-brief", () => {});
    expect(read(fine)).toBe(fine);
    const ours = { envelope: { artifact: "marketing-strategy" },
      body: { budget: { mediaMonthly: guess("1.00") } } };
    expect(read(ours)).toBe(ours);
  });
});
