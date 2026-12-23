import { describe, expect, it } from "vitest";
import { brandTokens } from "../src";

const brand = (more: object) => ({ name: "Demo", colours: {
  ground: "#000000", ink: "#ffffff", accent: "#ff0000" },
fonts: { display: "Inter", body: "Inter" }, ...more });

describe("what a brand may put into a rendered page", () => {
  it("takes a plain logo", () => {
    const logoSvg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '
      + '10 10"><use href="#a"/><circle cx="5" cy="5" r="4"/></svg>';
    expect(brandTokens.safeParse(brand({ logoSvg })).success).toBe(true);
  });
  it.each(['<svg><script>x()</script></svg>', '<svg onload="x()"></svg>',
    '<svg><image href="file:///etc/passwd"/></svg>',
    '<svg><image xlink:href="http://example.test/a"/></svg>',
    '<svg><foreignObject></foreignObject></svg>', '<img src=x>',
    '<svg><style>@import url(http://example.test/a)</style></svg>',
  ])("takes no logo that runs or fetches: %s", (logoSvg) => {
    expect(brandTokens.safeParse(brand({ logoSvg })).success).toBe(false);
  });
  it("takes a font family name, not markup", () => {
    const bad = brand({ fonts: { display: 'a"}</style><script>', body:
      "Inter" } });
    expect(brandTokens.safeParse(bad).success).toBe(false);
  });
});
