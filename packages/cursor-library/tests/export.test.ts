// The exported code: each cursor in the three formats is self-contained,
// parses, carries the settings and (HTML) really runs in a browser.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { transform } from "esbuild";
import type { Browser, Page } from "playwright-core";
import { MARKETING_CURSORS } from "../src/index";
import { marketingExportCursor } from "../src/export";
import { chromiumFound, openPage } from "../live/bundle";

const has = chromiumFound();
let browser: Browser, page: Page;
beforeAll(async () => {
  if (!has) return;
  ({ browser, page } = await openPage("void 0;"));
}, 60_000);
afterAll(async () => { await browser?.close(); });

describe("every cursor exports to all three formats", () => {
  for (const c of MARKETING_CURSORS) {
    it(`${c.id}: html, react and svelte are self-contained and parse`,
      async () => {
        const html = await marketingExportCursor(c.id);
        const js = html.code.split("<script>")[1]!.split("</script>")[0]!;
        expect(() => new Function(js)).not.toThrow();
        const tsx = await marketingExportCursor(c.id, { format: "react" });
        await expect(transform(tsx.code, { loader: "tsx" })).resolves
          .toBeDefined();
        const sv = await marketingExportCursor(c.id, { format: "svelte" });
        const body = sv.code.split("<script>")[1]!.split("</script>")[0]!
          .replace(/import \{ onMount \} from "svelte";/, "");
        expect(() => new Function(body.replace(/onMount\(/, "(")))
          .not.toThrow();
        for (const e of [html, tsx, sv]) {
          expect(e.code.replace("http://www.w3.org/2000/svg", ""))
            .not.toMatch(/https?:\/\/|fetch\(|XMLHttp|require\(/);
          expect(e.file).toMatch(/^Marketing[A-Z]/);
        }
      }, 30_000);
  }
});

describe("what an export carries", () => {
  it("bakes in the checked settings, and refuses bad ones", async () => {
    const e = await marketingExportCursor("silky", { settings: {
      width: 99, colour0: "#AA00FF" } });
    expect(e.code).toContain('"width":40');
    expect(e.code).toContain('"colour0":"#aa00ff"');
    await expect(marketingExportCursor("silky", { settings: { nope: 1 } }))
      .rejects.toThrow(/unknown setting/);
    await expect(marketingExportCursor("nope")).rejects.toThrow(/no such/);
  });
  it("carries only its own file's cursors, so a small one is small",
    async () => {
      const a = await marketingExportCursor("aero-arrow");
      const f = await marketingExportCursor("fluid-smoke");
      expect(a.bytes).toBeLessThan(40_000);
      expect(f.code).not.toContain("flashlight");
    });
});

describe.skipIf(!has)("the HTML export, run in a browser", () => {
  it("puts a cursor on the page that draws where the mouse goes",
    async () => {
      const e = await marketingExportCursor("silky");
      await page.setContent(`<body style="margin:0;background:#10151c">
        <div data-mf-cursor style="width:600px;height:400px"></div>
        ${e.code}</body>`);
      for (let i = 0; i < 30; i++)
        await page.mouse.move(60 + i * 12, 100 + Math.sin(i / 3) * 60);
      await page.waitForTimeout(300);
      const r = await page.evaluate(() => {
        const cv = document.querySelector("canvas")!;
        const d = cv.getContext("2d")!.getImageData(0, 0, cv.width,
          cv.height).data;
        let ink = 0;
        for (let i = 3; i < d.length; i += 4) if (d[i]! > 20) ink++;
        return { ink, n: document.querySelectorAll("canvas").length };
      });
      expect(r.n).toBe(1);
      expect(r.ink).toBeGreaterThan(200);
    }, 30_000);
});
