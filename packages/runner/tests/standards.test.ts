// LEDGER 4oi: a maker's and a reviewer's first message on a judged
// piece carries the judge's standards block, whole; other pieces do not.
import { readFileSync } from "node:fs";
import path from "node:path";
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

describe("the sector's guidelines reach the maker at run time (4ol)", () => {
  const sectorOf = (s: string) => JSON.parse(readFileSync(path.join(ROOT,
    "org/floor-guidelines.json"), "utf8")).sectors.find((x: { sector: string
  }) => x.sector === s).guidelines[0].id as string;
  it("gives the job's sector's own guidelines, and not another's", () => {
    const food = buildFirstMessage(ROOT, { ...make, sector: "food-drink" },
      "");
    expect(food).toContain(sectorOf("food-drink"));
    expect(food).not.toContain(sectorOf("law"));
    expect(food).toContain(marketingStandardsFor("post", ROOT, false,
      "food-drink"));
  });
  it("gives the general guidelines only when the task has no sector",
    () => {
      expect(buildFirstMessage(ROOT, make, "")).not.toContain(
        sectorOf("food-drink"));
    });
});
