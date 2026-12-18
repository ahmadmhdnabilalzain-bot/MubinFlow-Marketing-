// LEDGER 4oi: a maker's and a reviewer's first message on a judged
// piece carries the judge's standards block, whole; other pieces do not.
import { describe, expect, it } from "vitest";
import { marketingStandardsFor } from "@payroll/marketing/marketing";
import { buildFirstMessage, standardsPreload } from "../src/standards";
import { ROOT, TASK } from "./kit";

const make = { ...TASK, agent: "social-media-manager" as const,
  artifact: "design-deliverable" as const, step: "start" };
const review = { ...make, step: "review" };

describe("the standards in a first message", () => {
  it("is in the maker's and the reviewer's, the same block", () => {
    const block = marketingStandardsFor("post", ROOT);
    for (const t of [make, review]) {
      expect(buildFirstMessage(ROOT, t, "")).toContain(block);
    }
  });
  it("is not in the task of a piece the judge does not score", () => {
    expect(standardsPreload(ROOT, TASK)).toBe("");
    expect(buildFirstMessage(ROOT, TASK, "")).not.toContain("STANDARDS");
  });
});
