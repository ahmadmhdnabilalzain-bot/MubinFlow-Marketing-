// The still is markup a page may inline: an accent that is not a hex
// colour must not reach it.
import { describe, expect, it } from "vitest";
import { stillFallbackSvg } from "../src/fallback";

describe("the accent of the still", () => {
  it("keeps a hex colour", () => {
    expect(stillFallbackSvg("interior", { accent: "#12ab34" }))
      .toContain('fill="#12ab34"');
  });
  it("falls back for anything else", () => {
    const svg = stillFallbackSvg("interior",
      { accent: '"/><script>x()</script>' });
    expect(svg).not.toContain("<script>");
    expect(svg).toContain('fill="#2b3fff"');
  });
});
