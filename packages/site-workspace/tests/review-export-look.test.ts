// The pause button's icon is a control, not a drawn object: an exported
// effect passes the build check. Any other SVG written in code does not.
import { describe, expect, it } from "vitest";
import { codeFaults } from "../../../tools/lib/code-look.mjs";
import { marketingExportEffect } from "../../site-shaders/src/export";
import { PAUSE_ICONS } from "../../site-shaders/src/pause-icon";

const faults = (text: string, path = "src/a.js") =>
  codeFaults([{ path, text }], {});
const lit = (t: string) => (t.match(/[^]{1,20}/g) ?? [])
  .map((c) => JSON.stringify(c)).join("+");

describe("the build check and our pause icon", () => {
  it("passes an exported effect", () => {
    const { html } = marketingExportEffect("beams",
      ["#101820", "#2d6bff"]);
    expect(faults(html, "public/fx.html")).toEqual([]);
  });
  it("passes both icons, whole or in pieces", () => {
    for (const icon of PAUSE_ICONS) {
      expect(faults(`var i=[${lit(icon)}];`)).toEqual([]);
    }
  });
  it("refuses another drawing in the icon's frame", () => {
    const cup = PAUSE_ICONS[0].replace(/d="[^"]+"/, 'd="M2 2h9v12H2z"');
    expect(faults(`var i=${lit(cup)};`).join()).toMatch(/writes SVG/);
  });
  it("refuses the icon with more drawn after it", () => {
    const more = `var i=${lit(PAUSE_ICONS[0])}+"<svg><circle r='9'/>";`;
    expect(faults(more).join()).toMatch(/writes SVG/);
  });
});
