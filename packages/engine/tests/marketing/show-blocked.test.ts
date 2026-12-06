import { describe, expect, it, vi } from "vitest";

// Every class that shows a document to the client is taken out of the
// product, so a shown document cannot move and says why.
vi.mock("@payroll/contract", async (original) => {
  const real = await original<typeof import("@payroll/contract")>();
  return { ...real, MARKETING_ACTION_CLASSES: real.MARKETING_ACTION_CLASSES
    .map((c) => (c.kind === "shown-to-client"
      ? { ...c, inProduct: false } : c)) };
});

import { MARKETING_LIFECYCLE } from "@payroll/contract";
import { marketingNextSteps } from "../../src/marketing/lifecycle";
import { docOf, facts } from "./e4-kit";

const show = Object.entries(MARKETING_LIFECYCLE).find(([, r]) =>
  (r as { releasedBy?: string }).releasedBy === "show")![0];

describe("a document whose showing class is outside the product", () => {
  const r = marketingNextSteps([docOf(show, { status: "signed-off" })],
    facts());
  it("proposes no step for it", () => {
    expect(r.ok && r.steps.filter((s) => s.artifact === show)).toEqual([]);
  });
  it("says why it cannot move", () => {
    expect(r.ok && r.blocked).toEqual([expect.objectContaining({
      artifact: show, why: expect.stringContaining("outside the product"),
    })]);
  });
});
