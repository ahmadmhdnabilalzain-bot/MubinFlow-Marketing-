import { createServer, type Server } from "node:http";
import {
  appendFileSync, mkdirSync, readFileSync, writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { build } from "esbuild";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Browser, Page } from "playwright-core";
import { launch } from "../../../tests/serve";

// Set PROOF_DIR to also file the frames and the run log.
const PROOF = process.env["PROOF_DIR"];
const LAB = new URL("../../../../../lab/cap-map/web-c/micro-tactile/",
  import.meta.url).pathname;
const log = (line: string) => {
  if (!PROOF) return;
  mkdirSync(PROOF, { recursive: true });
  appendFileSync(join(PROOF, "run-log.txt"), line + "\n");
};

let server: Server, url = "", browser: Browser;
beforeAll(async () => {
  if (PROOF) { mkdirSync(PROOF, { recursive: true });
    writeFileSync(join(PROOF, "run-log.txt"), ""); }
  const out = await build({ entryPoints: [LAB + "demo.ts"], bundle: true,
    format: "esm", write: false, target: "es2022", platform: "browser",
    logLevel: "error" });
  const js = out.outputFiles[0]!.text, html = readFileSync(LAB + "index.html");
  server = createServer((req, res) => {
    const path = (req.url ?? "/").split("?")[0];
    if (path === "/main.js") {
      res.writeHead(200, { "content-type": "text/javascript" }).end(js);
    } else res.writeHead(200, { "content-type": "text/html" }).end(html);
  });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  url = `http://127.0.0.1:${(server.address() as { port: number }).port}`;
  browser = await launch();
});
afterAll(async () => { await browser.close(); server.close(); });

interface Open { width?: number; query?: string; reduce?: boolean }
async function open(o: Open = {}): Promise<Page> {
  const page = await browser.newPage({ viewport: { width: o.width ?? 1440,
    height: 900 }, reducedMotion: o.reduce ? "reduce" : "no-preference" });
  page.on("pageerror", (e) => { throw e; });
  await page.goto(`${url}/?${o.query ?? ""}`);
  await page.waitForSelector(".mt-hold");
  return page;
}
const live = (p: Page) => p.locator("[data-mt-live]").textContent();
const shot = async (p: Page, name: string) => {
  if (PROOF) await p.screenshot({ path: join(PROOF, name), fullPage: true });
};

describe("five controls on one page, by keyboard", () => {
  it("hold: Enter held confirms and is announced, early release cancels",
    async () => {
      const p = await open();
      const hold = p.locator(".mt-hold");
      await hold.focus();
      await p.keyboard.down("Enter"); await p.waitForTimeout(500);
      await p.keyboard.up("Enter");
      expect(await hold.getAttribute("data-state")).toBe("idle");
      await p.waitForFunction(() => document
        .querySelector("[data-mt-live]")?.textContent?.startsWith("Cancelled"));
      await p.keyboard.down("Enter"); await p.waitForTimeout(1800);
      await p.keyboard.up("Enter");
      expect(await hold.getAttribute("data-state")).toBe("done");
      await p.waitForFunction(() => document
        .querySelector("[data-mt-live]")?.textContent === "Confirmed");
      log("hold: Enter 500 ms cancels, Enter 1800 ms confirms, announced");
      await p.close();
    });
  it("hold: a real pointer press works the same", async () => {
    const p = await open();
    const b = (await p.locator(".mt-hold").boundingBox())!;
    await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
    await p.mouse.down(); await p.waitForTimeout(1800); await p.mouse.up();
    expect(await p.locator(".mt-hold").getAttribute("data-state")).toBe("done");
    log("hold: mouse press 1800 ms confirms");
    await p.close();
  });
  it("slide: ten arrow presses confirm and are announced", async () => {
    const p = await open();
    const h = p.locator(".mt-handle");
    await h.focus();
    for (let i = 0; i < 5; i++) await p.keyboard.press("ArrowRight");
    expect(await h.getAttribute("aria-valuenow")).toBe("50");
    const slide = p.locator(".mt-slide");
    expect(await slide.getAttribute("data-state")).toBe("idle");
    for (let i = 0; i < 5; i++) await p.keyboard.press("ArrowRight");
    expect(await slide.getAttribute("data-state")).toBe("done");
    await p.waitForFunction(() => document
      .querySelector("[data-mt-live]")?.textContent === "Confirmed");
    log("slide: 5 arrows reach 50, 10 arrows confirm, announced");
    await p.close();
  });
  it("slide: a drag short of the end springs back, to the end confirms",
    async () => {
      const p = await open();
      const t = (await p.locator(".mt-slide").boundingBox())!;
      const h = (await p.locator(".mt-handle").boundingBox())!;
      const y = h.y + h.height / 2;
      await p.mouse.move(h.x + 5, y); await p.mouse.down();
      await p.mouse.move(t.x + t.width * 0.5, y, { steps: 5 });
      await p.mouse.up();
      expect(await p.locator(".mt-handle").getAttribute("aria-valuenow"))
        .toBe("0");
      await p.waitForTimeout(450); // let it finish springing back
      await p.mouse.move(h.x + 5, y); await p.mouse.down();
      await p.mouse.move(t.x + t.width + 40, y, { steps: 8 });
      await p.mouse.up();
      expect(await p.locator(".mt-slide").getAttribute("data-state"))
        .toBe("done");
      log("slide: pointer drag to half springs back, to the end confirms");
      await p.close();
    });
  it("squish: Space and Enter switch it, each change is announced",
    async () => {
      const p = await open();
      const s = p.locator(".mt-switch");
      await s.focus();
      expect(await s.getAttribute("aria-checked")).toBe("false");
      await p.keyboard.press("Space");
      expect(await s.getAttribute("aria-checked")).toBe("true");
      await p.waitForFunction(() => document
        .querySelector("[data-mt-live]")?.textContent === "On");
      await p.keyboard.press("Enter");
      expect(await s.getAttribute("aria-checked")).toBe("false");
      await p.waitForFunction(() => document
        .querySelector("[data-mt-live]")?.textContent === "Off");
      log("squish: Space turns on (On), Enter turns off (Off), announced");
      await p.close();
    });
  it("scrub: arrows step, typed Arabic digits are read", async () => {
    const p = await open({ query: "lang=ar" });
    const s = p.locator(".mt-scrub");
    expect(await s.textContent()).toBe("١٬٢٥٠ درهم");
    await s.focus();
    await p.keyboard.press("ArrowUp");
    expect(await s.getAttribute("aria-valuenow")).toBe("1300");
    // An Arabic keyboard sends these as the key itself; Playwright's
    // press() has no name for them, so the key events are sent directly.
    for (const ch of "٢٠٠٠") await s.dispatchEvent("keydown", { key: ch });
    expect(await s.textContent()).toBe("٢٠٠٠");
    await p.keyboard.press("Enter");
    expect(await s.getAttribute("aria-valuenow")).toBe("2000");
    expect(await s.textContent()).toBe("٢٬٠٠٠ درهم");
    log("scrub: Arabic digits shown ١٬٢٥٠, ArrowUp 1300, typed ٢٠٠٠ = 2000");
    await shot(p, "ar-1440.png");
    await p.close();
  });
  it("scrub: Western digits typed into an English field", async () => {
    const p = await open();
    const s = p.locator(".mt-scrub");
    expect(await s.textContent()).toBe("1,250 AED");
    await s.focus();
    for (const ch of "99") await p.keyboard.press(ch);
    await p.keyboard.press("Enter");
    expect(await s.getAttribute("aria-valuenow")).toBe("99");
    await p.close();
  });
});

describe("confetti and reduced motion", () => {
  it("a burst draws a canvas that is aria-hidden and removes itself",
    async () => {
      const p = await open();
      await p.locator("[data-role=party]").focus();
      await p.keyboard.press("Enter");
      const cv = p.locator("canvas[data-mt-confetti]");
      await cv.waitFor();
      expect(await cv.getAttribute("aria-hidden")).toBe("true");
      await shot(p, "en-1440-confetti.png");
      const n = await p.evaluate(() =>
        ((window as never as { __mt: { bursts: number[] } }).__mt).bursts[0]);
      expect(n).toBeGreaterThan(0);
      await cv.waitFor({ state: "detached", timeout: 6000 });
      log(`confetti: ${n} pieces, canvas aria-hidden, removed itself`);
      await p.close();
    });
  it("reduced motion: no confetti, results still announced", async () => {
    const p = await open({ reduce: true });
    await p.locator("[data-role=party]").focus();
    await p.keyboard.press("Enter");
    await p.waitForFunction(() => (window as never as
      { __mt: { bursts: number[] } }).__mt.bursts.length === 1);
    expect(await p.locator("canvas[data-mt-confetti]").count()).toBe(0);
    const b = await p.evaluate(() => (window as never as
      { __mt: { bursts: number[] } }).__mt.bursts);
    expect(b).toEqual([0]);
    const h = p.locator(".mt-handle");
    await h.focus(); await p.keyboard.press("End");
    expect(await p.locator(".mt-slide").getAttribute("data-state"))
      .toBe("done");
    expect(await live(p)).toBe("Confirmed");
    expect(await p.locator("canvas[data-mt-confetti]").count()).toBe(0);
    await p.locator(".mt-switch").focus(); await p.keyboard.press("Space");
    const sx = await p.locator(".mt-thumb").evaluate((e) =>
      getComputedStyle(e).transform);
    expect(sx).not.toContain("1.1");
    log("reduced motion: confetti pieces 0, no canvas, slide still confirms");
    await shot(p, "en-1440-reduced.png");
    await p.close();
  });
});

describe("a phone", () => {
  for (const lang of ["en", "ar"]) {
    it(`375 wide, ${lang}: nothing overflows, every control in view`,
      async () => {
        const p = await open({ width: 375, query: `lang=${lang}` });
        const over = await p.evaluate(() =>
          document.documentElement.scrollWidth - innerWidth);
        expect(over).toBeLessThanOrEqual(0);
        for (const sel of [".mt-hold", ".mt-slide", ".mt-switch", ".mt-scrub",
          "[data-role=party]"]) {
          const b = (await p.locator(sel).boundingBox())!;
          expect(b.x, sel).toBeGreaterThanOrEqual(0);
          expect(b.x + b.width, sel).toBeLessThanOrEqual(375);
          expect(b.height, sel).toBeGreaterThanOrEqual(36);
        }
        log(`375 wide ${lang}: scroll overflow ${over}px, all five in view`);
        await shot(p, `${lang}-375.png`);
        await p.close();
      });
  }
  it("375 wide, 1440 wide English frames", async () => {
    const a = await open({ width: 1440 }); await shot(a, "en-1440.png");
    await a.close();
  });
});
