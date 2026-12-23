// Content taller than a phone screen still appears, and a resize that
// changes no breakpoint writes nothing.
import { build } from "esbuild";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { chromiumFound, launch } from "../live/bundle";
import { createBreakpoints } from "../src";
import { envOf, rec } from "./helpers";

const dir = path.join(import.meta.dirname, "..");
const entry = `import { mountEvents } from "./src";
const el = document.getElementById("t");
window.v = {};
mountEvents(el, { setParam: (n, x) => { window.v[n] = x; } },
  [{ kind: "appear", duration: 100,
    params: [{ param: "opacity", from: 0, to: 1 }] }]);`;

async function opacityOf(height: number): Promise<number> {
  const js = (await build({ stdin: { contents: entry, resolveDir: dir },
    bundle: true, write: false, format: "iife" })).outputFiles[0]!.text;
  const browser = await launch();
  try {
    const page = await browser.newPage({
      viewport: { width: 390, height: 700 } });
    page.setDefaultTimeout(5000);
    await page.setContent(`<body style="margin:0"><div style="height:`
      + `900px"></div><div id="t" style="height:${height}px"></div>`);
    await page.addScriptTag({ content: js });
    await page.evaluate("scrollTo(0, 1100)");
    await page.waitForTimeout(800);
    return await page.evaluate("window.v.opacity") as number;
  } finally { await browser.close(); }
}

describe.skipIf(!chromiumFound())("appear on a small screen", () => {
  it.each([300, 4000])("shows a block %i px tall", async (h) => {
    expect(await opacityOf(h)).toBe(1);
  }, 40_000);
});

describe("breakpoints with no rule in force", () => {
  it("writes nothing on a resize below the first rule", () => {
    const t = rec();
    const b = createBreakpoints(t, { kind: "breakpoints",
      base: { scale: 1 }, rules: [{ name: "wide", minWidth: 800,
        params: { scale: 2 } }] }, envOf({ width: 390 }));
    const n = t.n;
    b.resize(400);
    expect(t.n).toBe(n);
  });
});
