// One logo filter: what motion-html refuses a logo for, the templates
// refuse it for too.
import { describe, expect, it } from "vitest";
import { brandTokens } from "../../motion-html/src/tokens";
import { safeSvg } from "../src/svg-guard";

const svg = (body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
const motion = (logoSvg: string) => brandTokens.safeParse({ name: "Demo",
  colours: { ground: "#000000", ink: "#ffffff", accent: "#ff0000" },
  fonts: { display: "Inter", body: "Inter" }, logoSvg }).success;
const templates = (s: string) => {
  try { safeSvg(s); return true; } catch { return false; }
};

describe("both renderers judge a logo alike", () => {
  it.each(['<iframe/>', '<object/>', '<embed/>', '<!ENTITY a "b">',
    '<script>x()</script>', '<g onload="x()"/>',
    '<image href="https://example.invalid/a.png"/>',
    '<animate attributeName="href" values="https://example.invalid/a"/>',
    '<set attributeName="xlink:href" to="https://example.invalid/a"/>',
  ])("refuses %s", (body) => {
    expect(templates(svg(body))).toBe(false);
    expect(motion(svg(body))).toBe(false);
  });
  it.each(['<use href="#a"/>', '<path fill="url(#g)"/>',
    '<image href="data:image/png;base64,AA=="/>',
    '<animate attributeName="opacity" values="0;1"/>',
  ])("takes %s", (body) => {
    expect(templates(svg(body))).toBe(true);
    expect(motion(svg(body))).toBe(true);
  });
});
