import { MarketingStoredDocument } from "@payroll/contract";
import { marketingQuestionsView } from "@payroll/engine/marketing";
import { describe, expect, it } from "vitest";
import { loadFixture } from "../../../contract/tests/marketing-fixture";
import { marketingStoredRefusal, marketingUpgradeStored }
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
    expect(now.body.budget.mediaMonthly).toEqual({ askedOf: "the client",
      notKnown: "client demo-bakery, order C-0001-J001: the figure "
        + "stored at budget.mediaMonthly was a guess and is not read" });
    expect(now.body[G].baselineValue.notKnown).toContain("baselineValue");
    expect(JSON.stringify(now)).not.toContain("5000.00");
    const asked = marketingQuestionsView(now.body)
      .flatMap((g) => g.questions);
    expect(asked.find((q) => q.field === "budget.mediaMonthly")?.ask)
      .toBe("What is your own figure for: Monthly media budget?");
    expect(asked.map((q) => q.field)).toContain(`${G}.baselineValue`);
    expect(sound(now)).toEqual([]);
    expect(JSON.stringify(was)).toBe(kept);
    expect(marketingStoredRefusal("document", was)).toBeNull();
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
  it("recommendation: the old list becomes questions", () => {
    const now = read(old("agency-recommendation", (b) => {
      b.assumed = { assumptions: [{ field: "monthly budget",
        assumed: "AED 5,000", because: "usual" }] };
    }));
    expect(now.body.assumed).toBeUndefined();
    expect(now.body.openQuestions.at(-1)).toBe("client demo-bakery, order "
      + "C-0001-J001: what is monthly budget? We had guessed it, and a "
      + "guess is not read.");
    expect(JSON.stringify(now)).not.toContain("5,000");
    expect(sound(now)).toEqual([]);
  });
  it("leaves a record with no guess, and other kinds, as they are", () => {
    const fine = old("client-brief", () => {});
    expect(read(fine)).toBe(fine);
    const ours = { envelope: { artifact: "marketing-strategy" },
      body: { budget: { mediaMonthly: guess("1.00") } } };
    expect(read(ours)).toBe(ours);
  });
});
