import { describe, expect, it } from "vitest";
import { marketingStoredRefusal }
  from "../../src/marketing/ports/stored-upgrade";

const G = "goalTargetCeilingLeadDefinition";
const guess = { assumed: 40, basis: "A benchmark", source: "a pack",
  date: "2026-12-01" };
const doc = (artifact: string, body: unknown) =>
  ({ envelope: { artifact }, body });

describe("a stored brief holding a guessed client fact", () => {
  it("is refused on read, naming each field", () => {
    const why = marketingStoredRefusal("document", doc("client-brief",
      { [G]: { baselineValue: guess }, budget: { mediaMonthly: guess } }));
    expect(why).toContain(`${G}.baselineValue, budget.mediaMonthly`);
    expect(why).toContain("ask the order again");
  });
  it("reads a brief that says not known, and our own estimates", () => {
    const nk = { notKnown: "the client does not know", askedOf: "owner" };
    expect(marketingStoredRefusal("document", doc("client-brief",
      { budget: { mediaMonthly: nk, agencyFee: "3000.00" } }))).toBeNull();
    expect(marketingStoredRefusal("document", doc("marketing-strategy",
      { budget: { mediaMonthly: guess } }))).toBeNull();
  });
});
