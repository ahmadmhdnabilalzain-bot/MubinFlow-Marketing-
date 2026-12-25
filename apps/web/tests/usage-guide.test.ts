import { describe, expect, it } from "vitest";
import { marketingClientLine, marketingClientLineHeld }
  from "@payroll/contract";
import { usageGuide } from "../src/server/content-zip";

// A paper with any line held in English has no Arabic half: it is left
// out whole, never sent with English under an Arabic heading.
describe("the guide inside a content package", () => {
  it("has its title once while a line of it is held", () => {
    expect(marketingClientLineHeld("social.guide.own")).toBe(true);
    const title = marketingClientLine("social.guide.title");
    const guide = usageGuide(true);
    expect(guide.split(title.en)).toHaveLength(2);
    expect(guide).not.toContain(title.ar);
    expect(guide).not.toContain("=".repeat(40));
  });
});
