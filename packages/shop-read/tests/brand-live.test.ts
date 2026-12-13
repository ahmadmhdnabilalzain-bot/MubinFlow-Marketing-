// The live brand reader, run for real once: Chromium through
// web-capture on an invented shop served from this machine.
import { afterAll, describe, expect, it } from "vitest";
import { liveBrand } from "../src";
import { html, serve, type Shop } from "./shops";

let shop: Shop | undefined;
afterAll(() => shop?.close());

describe("liveBrand on a local fixture site", () => {
  it("reads colours and fonts through Chromium", async () => {
    shop = await serve((p) => p === "/" ? html(
      "<h1>Nursery Nook</h1><p>Cots for Dubai nurseries.</p>"
      + "<button>Shop cots</button>",
      "<style>body{background:#f4efe6;color:#2b2b2b;"
      + "font-family:Georgia,serif}h1{color:#c0392b;"
      + "font-family:Georgia,serif}button{background:#c0392b;"
      + "color:#fff;padding:12px}</style>") : null);
    const t = await liveBrand({ allowLocal: true }).read(`${shop.base}/`);
    expect(t).not.toBeNull();
    expect(t!.colours.length).toBeGreaterThan(0);
    expect(t!.colours.every((c) => /^#[0-9a-f]{6}$/.test(c.hex)))
      .toBe(true);
    expect(t!.headingFont ?? t!.bodyFont).toMatch(/georgia|serif/i);
  }, 120_000);
});
