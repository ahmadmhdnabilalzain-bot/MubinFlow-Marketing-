import { describe, expect, it } from "vitest";
import { marketingLogoSvg } from "../src";

describe("a business name with an ampersand", () => {
  it.each(["side", "stack", "split"] as const)("is set (%s)", (layout) => {
    const svg = marketingLogoSvg("finch", { name: "Noor & Sons", layout });
    expect(svg).toContain("Noor &amp; Sons");
    expect(svg).not.toMatch(/&(?!amp;)/);
  });
});
