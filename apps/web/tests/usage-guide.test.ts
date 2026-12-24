import { describe, expect, it } from "vitest";
import { marketingClientLine } from "@payroll/contract";
import { usageGuide } from "../src/server/content-zip";

// A group with no judged Arabic line left has no Arabic half: the
// guide never repeats the English under an Arabic divider.
describe("the guide inside a content package", () => {
  it("has its title once while there is no Arabic to show", () => {
    const title = marketingClientLine("social.guide.title");
    expect(title.ar).toBe(title.en);
    const guide = usageGuide(true);
    expect(guide.split(title.en)).toHaveLength(2);
    expect(guide).not.toContain("=".repeat(40));
  });
});
