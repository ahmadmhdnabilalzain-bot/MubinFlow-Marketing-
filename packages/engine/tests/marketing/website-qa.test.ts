// LEDGER 5di: a website order has its quality report between the build
// and the launch, and something starts it.
import { describe, expect, it } from "vitest";
import { marketingPlanTriggers, marketingCanStart } from
  "../../src/marketing";
import { marketingNextSteps } from "../../src/marketing/lifecycle";
import type { MarketingHaveDoc, MarketingNextFacts }
  from "../../src/marketing/lifecycle";

const PERIOD = "2026-12-01-31d";
const F: MarketingNextFacts = { major: false, conditions: [],
  client: "walk-client", period: PERIOD, today: "2026-12-20",
  level: 1, scope: ["always", "website"] };
const doc = (artifact: string, status: string) => ({ artifact, status,
  version: 1, clientApproved: true }) as unknown as MarketingHaveDoc;
const base = [doc("measurement-plan", "signed-off"),
  doc("usage-report", "signed-off")];

/** What starts for these documents, by itself or from a trigger. */
function started(have: MarketingHaveDoc[]): string[] {
  const triggers = marketingPlanTriggers(have.map((h) =>
    ({ ...h, period: PERIOD, body: {} })) as never);
  const n = marketingNextSteps(have, { ...F, triggers });
  return n.ok ? n.steps.flatMap((s) => "artifact" in s
    ? [s.artifact as string] : []) : [n.message];
}

describe("a website order from build to launch", () => {
  for (const status of ["draft", "in-review"]) {
    it(`starts the quality report on a build ${status}`, () => {
      expect(started([...base, doc("website-build", status)]))
        .toContain("qa-report");
    });
  }
  it("is ready to launch once the report is signed off", () => {
    const can = (have: MarketingHaveDoc[]) => marketingCanStart(
      "website-launch", have as never,
      { scope: F.scope as never, period: PERIOD, conditions: [] }).ok;
    const built = [...base, doc("website-build", "signed-off")];
    expect(can(built)).toBe(false);
    expect(can([...built, doc("qa-report", "signed-off")])).toBe(true);
  });
});
