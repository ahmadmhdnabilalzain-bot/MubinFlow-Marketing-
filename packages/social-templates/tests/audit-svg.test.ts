import { describe, expect, it } from "vitest";
import { safeSvg } from "../src/svg-guard";

const svg = (body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg">${body}</svg>`;

describe("a logo SVG", () => {
  it("may refer to itself and to inline pictures", () => {
    for (const b of ['<path fill="url(#g)" d="M0 0"/>',
      '<use href="#m"/>', '<use xlink:href="#m"/>',
      '<image href="data:image/png;base64,AA=="/>',
      "<rect style=\"fill:url('#g')\"/>"]) {
      expect(() => safeSvg(svg(b)), b).not.toThrow();
    }
  });
  it("holds no handler and fetches nothing", () => {
    for (const b of ['<image/onerror="x()"/>', '<g onload="x()"/>',
      '<image href="https://example.invalid/a.png"/>',
      '<image href=" //example.invalid/a.png"/>',
      '<rect style="fill:url(https://example.invalid/p)"/>',
      '<style>@import "a.css";</style>']) {
      expect(() => safeSvg(svg(b)), b).toThrow(/brand:/);
    }
  });
});
