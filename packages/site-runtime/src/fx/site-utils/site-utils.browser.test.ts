// Live run of the five behaviours (and the exit prompt) on the lab
// page in Chromium: 1440 and 375 wide, plus reduced motion. Set
// PROOF_DIR to file the frames; PROOF_LOG to write the run log.
import { createServer, type Server } from "node:http";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { build } from "esbuild";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Browser, Page } from "playwright-core";
import { launch } from "../../../tests/serve";

const LAB = new URL("../../../../../lab/cap-map/web-c/site-utils/",
  import.meta.url).pathname;
const PROOF = process.env["PROOF_DIR"], LOG = process.env["PROOF_LOG"];
const log: string[] = [];
const note = (s: string): void => { log.push(s); };
let server: Server, url = "", browser: Browser, js = "";

beforeAll(async () => {
  const out = await build({
    entryPoints: [new URL("./page-entry.ts", import.meta.url).pathname],
    bundle: true, format: "esm", write: false, target: "es2022",
    platform: "browser", logLevel: "error",
  });
  js = out.outputFiles[0]!.text;
  const html = readFileSync(join(LAB, "index.html"), "utf8");
  server = createServer((req, res) => {
    const path = (req.url ?? "/").split("?")[0];
    if (path === "/site-utils.js") {
      res.writeHead(200, { "content-type": "text/javascript" }).end(js);
    } else res.writeHead(200, { "content-type": "text/html" }).end(html);
  });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  url = `http://127.0.0.1:${(server.address() as { port: number }).port}`;
  browser = await launch();
});
afterAll(async () => {
  await browser.close(); server.close();
  if (LOG) {
    writeFileSync(LOG, "capc-site-utils live proof (LEDGER 4kg, 4vy)\n"
      + "Real modules on the lab page, headless Chromium. No model call, "
      + "no fal, no spend. Nothing judged (4tr).\n\n"
      + log.join("\n") + "\n");
  }
});

async function open(w: number, h: number, reduce = false,
  query = ""): Promise<Page> {
  const ctx = await browser.newContext({ viewport: { width: w, height: h },
    reducedMotion: reduce ? "reduce" : "no-preference" });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => { throw e; });
  await page.goto(`${url}/?${query}`);
  await page.waitForFunction(() => "__su" in window);
  return page;
}
const goY = async (p: Page, y: number): Promise<void> => {
  await p.evaluate((t) => window.scrollTo(0, t), y);
  await p.waitForTimeout(450);
};
const shot = async (p: Page, name: string): Promise<void> => {
  if (!PROOF) return;
  mkdirSync(PROOF, { recursive: true });
  await p.screenshot({ path: join(PROOF, name) });
};
const barScale = (p: Page): Promise<number> => p.evaluate(() => {
  const el = document.querySelector<HTMLElement>("[role=progressbar]")!;
  return new DOMMatrix(getComputedStyle(el).transform).a;
});
const hidden = (p: Page): Promise<boolean> => p.evaluate(() =>
  document.querySelector("header")!.hasAttribute("data-hidden"));

for (const [label, w, h] of [["1440", 1440, 900], ["375", 375, 700]] as
  [string, number, number][]) {
  describe(`at ${label} wide`, () => {
    it("progress fills with the scroll", async () => {
      const p = await open(w, h);
      const max = await p.evaluate(() =>
        document.documentElement.scrollHeight - innerHeight);
      expect(await barScale(p)).toBe(0);
      await goY(p, max / 2);
      const mid = await barScale(p);
      expect(mid).toBeGreaterThan(0.4); expect(mid).toBeLessThan(0.6);
      await goY(p, max);
      expect(await barScale(p)).toBeGreaterThan(0.98);
      note(`${label}: progress bar 0 at top, ${mid.toFixed(2)} at half, `
        + `1 at the bottom (page ${max}px scrollable)`);
      await shot(p, `progress-${label}.png`);
      await p.context().close();
    });
    it("header hides on a scroll down and returns on a scroll up", async () => {
      const p = await open(w, h);
      await goY(p, 600);
      const down = await hidden(p);
      await goY(p, 400);
      const up = await hidden(p);
      await goY(p, 0);
      expect(down).toBe(true); expect(up).toBe(false);
      note(`${label}: header hidden after scroll down ${down}, `
        + `hidden after scroll up ${up}`);
      await goY(p, 700); await shot(p, `hidden-${label}.png`);
      await p.context().close();
    });
    it("share uses the native sheet, then copies the link without one",
      async () => {
        const p = await open(w, h);
        await p.evaluate(() => {
          (navigator as unknown as { share: unknown }).share =
            async () => undefined;
        });
        await p.click("#share");
        await p.waitForFunction(() => document
          .querySelector("#share-note")!.textContent !== "");
        const native = await p.textContent("#share-note");
        await p.context().close();
        const q = await open(w, h, false, "nonative=1");
        await q.evaluate(() => {
          (window as unknown as { __copied: string }).__copied = "";
          Object.defineProperty(navigator, "clipboard", { value: {
            writeText: async (t: string) => {
              (window as unknown as { __copied: string }).__copied = t;
            } } });
        });
        await q.click("#share");
        await q.waitForFunction(() => document
          .querySelector("#share-note")!.textContent !== "");
        const copied = await q.evaluate(() =>
          (window as unknown as { __copied: string }).__copied);
        expect(native).toBe("shared");
        expect(await q.textContent("#share-note")).toBe("copied");
        expect(copied).toContain("127.0.0.1");
        note(`${label}: share result "${native}" with a share sheet; `
          + `"copied" with none, link copied: ${copied}`);
        await shot(q, `share-${label}.png`);
        await q.context().close();
      });
    it("shortcuts act on the page, not inside the search box", async () => {
      const p = await open(w, h);
      await p.keyboard.press("j");
      await p.waitForTimeout(300);
      const moved = await p.evaluate(() => scrollY);
      await p.keyboard.press("/");
      const focused = await p.evaluate(() => document.activeElement?.id);
      const y0 = await p.evaluate(() => scrollY);
      await p.keyboard.type("jjj/");
      const y1 = await p.evaluate(() => scrollY);
      const typed = await p.inputValue("#search");
      expect(moved).toBeGreaterThan(0);
      expect(focused).toBe("search");
      expect(typed).toBe("jjj/");
      expect(y1).toBe(y0);
      note(`${label}: J moved the page ${moved}px, / focused the search; `
        + `typing "jjj/" in it gave "${typed}" and moved the page `
        + `${y1 - y0}px`);
      await p.context().close();
    });
    it("squircle clips the cards", async () => {
      const p = await open(w, h);
      const clip = await p.evaluate(() => getComputedStyle(
        document.querySelector(".card")!).clipPath);
      expect(clip.startsWith("polygon(")).toBe(true);
      note(`${label}: card clip-path is a polygon of `
        + `${clip.split(",").length} points`);
      await p.evaluate(() => window.scrollTo(0, 120));
      await p.waitForTimeout(250);
      await shot(p, `squircle-${label}.png`);
      await p.context().close();
    });
    it("exit prompt stays silent until consent is decided", async () => {
      const p = await open(w, h);
      const leave = (): Promise<void> => p.evaluate(() => {
        document.dispatchEvent(new MouseEvent("mouseout",
          { clientY: 0, relatedTarget: null }));
      });
      await leave();
      const before = await p.evaluate(() =>
        (window as unknown as { __su: { exits: number } }).__su.exits);
      await p.click("#accept");
      await leave();
      await leave();
      const after = await p.evaluate(() =>
        (window as unknown as { __su: { exits: number } }).__su.exits);
      expect(before).toBe(0); expect(after).toBe(1);
      note(`${label}: exit prompts before consent ${before}, after the `
        + `choice and two exits ${after}`);
      await shot(p, `exit-${label}.png`);
      await p.context().close();
    });
  });
}

describe("reduced motion", () => {
  it("keeps the bar and hide working with no easing", async () => {
    const p = await open(1440, 900, true);
    const t = await p.evaluate(() => ({
      bar: getComputedStyle(document.querySelector(
        "[role=progressbar]")!).transitionDuration,
      head: getComputedStyle(document.querySelector("header")!)
        .transitionDuration }));
    await goY(p, 700);
    const hid = await hidden(p);
    const max = await p.evaluate(() =>
      document.documentElement.scrollHeight - innerHeight);
    await goY(p, max);
    const full = await barScale(p);
    expect(t.bar).toBe("0s"); expect(t.head).toBe("0s");
    expect(hid).toBe(true); expect(full).toBeGreaterThan(0.98);
    note(`reduced motion: bar transition ${t.bar}, header transition `
      + `${t.head}, header hidden ${hid}, bar at the bottom `
      + `${full.toFixed(2)}`);
    await shot(p, "reduced-motion.png");
    await p.context().close();
  });
});
