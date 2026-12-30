import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { marketingReadCouncilCore } from "../src";

const root = path.resolve(__dirname, "../../..");

describe("the council's standard, built from the owner's rules", () => {
  const core = marketingReadCouncilCore(root);
  it("is the website service's rules, each with its ledger id", () => {
    expect(core.text).toContain("Owner rules for website work");
    expect(core.ruleIds).toEqual(expect.arrayContaining(["4t", "4fq"]));
    for (const id of core.ruleIds) {
      expect(core.text).toContain(`- ${id}: `);
    }
  });
  it("carries no page of the old pool", () => {
    const guide = readFileSync(path.join(root,
      "skills/website-guide/anti-patterns.md"), "utf8");
    const item = /^### L2\..*$/m.exec(guide)![0];
    expect(core.text).not.toContain(item);
    expect(core.text).not.toContain("skills/");
  });
  it("is the same text, and hash, each time", () => {
    expect(marketingReadCouncilCore(root).hash).toBe(core.hash);
  });
});
