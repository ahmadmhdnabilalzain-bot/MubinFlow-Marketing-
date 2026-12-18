// LEDGER 4ol: the maker is told the brief's facts the judge scores a
// claim against, read by the same contract function.
import { describe, expect, it } from "vitest";
import type { MarketingStep } from "@payroll/engine/marketing";
import { marketingBriefFacts } from "@payroll/contract";
import {
  marketingBriefLine,
} from "../../../src/marketing/services/orchestrator-brief";

const body = { snapshot: { tradeName: "Leaf & Ember",
  business: "A tea house in Al Quoz.", serviceLines: ["Tea"],
  markets: ["Dubai"] }, channelsAndHistory: {
  claimedResults: "Rated 4.8 by 300 guests" } };
const view = { docs: [{ envelope: { artifact: "client-brief" }, body }] };
const step = (kind: string, artifact: string) => ({ kind, artifact,
  version: 1, by: "graphic-designer" }) as MarketingStep;

describe("the brief's facts in a maker's task", () => {
  it("are the judge's facts, line for line", () => {
    const line = marketingBriefLine(step("start", "design-deliverable"),
      view as never);
    const f = marketingBriefFacts(body as never);
    for (const x of [...f.facts, ...f.results]) {
      expect(line).toContain(x);
    }
    expect(line).toContain("judge scores any other claim as unsupported");
  });
  it("are not added to a review or to a piece nobody judges", () => {
    expect(marketingBriefLine(step("review", "design-deliverable"),
      view as never)).toBe("");
    expect(marketingBriefLine(step("start", "access-checklist"),
      view as never)).toBe("");
  });
});
