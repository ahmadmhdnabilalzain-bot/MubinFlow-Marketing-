import path from "node:path";
import { describe, expect, it } from "vitest";
import { marketingReadCouncilCore } from "../src";

const root = path.resolve(__dirname, "../../..");

describe("the council's core, read from the repository", () => {
  const core = marketingReadCouncilCore(root, { sector: "software",
    stage: "concept" });
  it("holds the never list and the minimum bar whole", () => {
    expect(core.files).toEqual(["website-guide/anti-patterns-2.md",
      "website-guide/anti-patterns.md", "website-guide/minimum-bar.md"]);
    expect(core.text).toContain("### L2. Cookie-cutter hero");
    expect(core.ruleIds).toEqual(expect.arrayContaining(["L2", "M1", "T1",
      "G1"]));
  });
  it("adds sections that match the stage and the sector", () => {
    const heads = core.sections.map((s) => s.heading);
    expect(heads).toEqual(expect.arrayContaining(["Colour", "Typography",
      "Concept", "Navigation and wayfinding"]));
  });
  it("is the same text, and hash, each time", () => {
    expect(marketingReadCouncilCore(root, { sector: "software",
      stage: "concept" }).hash).toBe(core.hash);
  });
});
