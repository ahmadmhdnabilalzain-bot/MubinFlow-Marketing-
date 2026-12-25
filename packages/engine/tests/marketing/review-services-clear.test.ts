// Review of the clear-out (5di): a client's store still holds documents
// of work we no longer do. Such a record is refused in the open and the
// client's other work goes on; it never stops the whole list.
import { describe, expect, it } from "vitest";
import { marketingNextSteps } from "../../src/marketing/lifecycle";
import type { MarketingHaveDoc, MarketingNextFacts }
  from "../../src/marketing/lifecycle";

const F: MarketingNextFacts = { major: false, conditions: [],
  client: "walk-client", period: "2026-12-01-31d", today: "2026-12-20",
  level: 1, scope: ["website"] };
const old = { artifact: "a-document-of-a-removed-service", version: 1,
  status: "signed-off", clientApproved: true } as unknown as
  MarketingHaveDoc;

describe("a stored document of a removed service", () => {
  const alone = marketingNextSteps([], F);
  const with_ = marketingNextSteps([old], F);
  it("does not stop the client's other work", () => {
    expect(alone.ok && alone.steps.length).toBeGreaterThan(0);
    expect(with_.ok ? with_.steps : with_.message)
      .toEqual(alone.ok && alone.steps);
  });
  it("is refused in the open, by name", () => {
    expect(with_.ok && with_.blocked.map((b) => b.why).join(" "))
      .toContain("a-document-of-a-removed-service is no longer made");
  });
});

describe("a stored scope naming a removed service", () => {
  const r = marketingNextSteps([], { ...F, scope: ["website",
    "a-removed-service" as never] });
  it("is read for what we sell, and says the rest by name", () => {
    const alone = marketingNextSteps([], F);
    expect(r.ok ? r.steps : r.message).toEqual(alone.ok && alone.steps);
    expect(r.ok && r.blocked.map((b) => b.why).join(" "))
      .toContain("a-removed-service is no longer sold");
  });
});
