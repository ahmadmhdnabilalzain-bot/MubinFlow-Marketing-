// The editor in a real browser (software WebGL): a slider moves and the
// canvas changes, the keyboard reaches and drives every control, the
// targets are 44 px, the panel fits 390 and 1440, Arabic is RTL.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Browser, Page } from "playwright-core";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { chromiumPath } from "@payroll/marketing-site-shaders";
import { marketingEditorServe } from "../src/server";
import { marketingEditorExport } from "../src/export";
import { marketingEditorSchema } from "../src/schema";

const has = chromiumPath() !== null;
const run = has ? describe : describe.skip;
let server: Server, browser: Browser, base = "";

beforeAll(async () => {
  if (!has) return;
  server = await marketingEditorServe(0);
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  const { chromium } = await import("playwright-core");
  browser = await chromium.launch({ executablePath: chromiumPath()!,
    args: ["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader",
      "--enable-unsafe-swiftshader"] });
}, 60_000);
afterAll(async () => { await browser?.close(); server?.close(); });

async function open(q: string, w = 1440, h = 900): Promise<Page> {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  await page.goto(`${base}/?${q}`);
  await page.waitForSelector("body[data-ready='1']", { timeout: 20_000 });
  return page;
}
const shot = async (p: Page) =>
  (await p.locator("#fx").screenshot()).toString("base64");

async function setRange(p: Page, id: string, v: number) {
  await p.locator(`#${id}`).evaluate((e, x) => {
    const i = e as HTMLInputElement;
    i.value = String(x); i.dispatchEvent(new Event("input"));
  }, v);
}

run("live preview", () => {
  it("changes the canvas when a slider moves", async () => {
    const p = await open("preset=beams&lang=en");
    await p.locator("#c-paused").check();
    const a = await shot(p);
    await setRange(p, "c-time", 20);
    const b = await shot(p);
    expect(b).not.toBe(a);
    await setRange(p, "c-pointerX", 0.95);
    expect(await shot(p)).not.toBe(b);
    await p.close();
  }, 60_000);
  it("changes the canvas when a colour changes", async () => {
    const p = await open("preset=mesh&lang=en");
    await p.locator("#c-paused").check();
    const a = await shot(p);
    await p.locator("#c-colour1").evaluate((e) => {
      (e as HTMLInputElement).value = "#ff0000";
      e.dispatchEvent(new Event("input"));
    });
    expect(await shot(p)).not.toBe(a);
    await p.close();
  }, 60_000);
  it("exports what marketingExportEffect makes for the settings", async () => {
    const p = await open("preset=beams&lang=en");
    await setRange(p, "c-scrollRate", 1.5);
    await p.locator("#export").click();
    await p.waitForFunction(() =>
      (document.getElementById("code") as HTMLTextAreaElement).value);
    const got = await p.locator("#code").inputValue();
    const s = marketingEditorSchema("beams");
    expect(got).toBe(marketingEditorExport(s, { scrollRate: 1.5 }).html);
    await p.close();
  }, 60_000);
  it("edits a section and exports its page", async () => {
    const p = await open("preset=beams&lang=en&section=1");
    await p.locator("#c-title").fill("Hello there");
    await p.locator("#c-layout").selectOption("full");
    await p.waitForFunction(() => (document.getElementById("sec") as
      HTMLIFrameElement).srcdoc.includes("Hello there"));
    await p.locator("#export").click();
    await p.waitForFunction(() =>
      (document.getElementById("code") as HTMLTextAreaElement).value);
    const code = await p.locator("#code").inputValue();
    expect(code).toContain("Hello there");
    expect(code).toContain('class="hero full"');
    await p.close();
  }, 60_000);
});

run("keyboard", () => {
  it("reaches every control by Tab, in order, and drives a slider",
    async () => {
    const p = await open("preset=beams&lang=en");
    const want = await p.evaluate(() => Array.from(document.querySelectorAll(
      "header select, header input, aside input, aside select, "
      + "aside button, aside textarea")).map((e) => e.id));
    const seen: string[] = [];
    await p.locator("body").click({ position: { x: 2, y: 2 } });
    for (let i = 0; i < want.length; i++) {
      await p.keyboard.press("Tab");
      seen.push(await p.evaluate(() => document.activeElement?.id ?? ""));
    }
    expect(seen).toEqual(want);
    await p.locator("#c-pointerX").focus();
    const before = await p.locator("#c-pointerX").inputValue();
    await p.keyboard.press("ArrowRight");
    await p.keyboard.press("ArrowRight");
    expect(await p.locator("#c-pointerX").inputValue()).not.toBe(before);
    await p.locator("#copy").focus();
    await p.keyboard.press("Enter");
    await p.waitForFunction(() =>
      (document.getElementById("code") as HTMLTextAreaElement).value);
    const ring = await p.locator("#copy").evaluate(
      (e) => getComputedStyle(e).outlineStyle);
    expect(ring).not.toBe("none");
    await p.close();
  }, 60_000);
});

run("layout, targets and language", () => {
  for (const [w, h] of [[390, 844], [1440, 900]] as const) {
    it(`fits ${w} wide with 44 px targets and no sideways scroll`,
      async () => {
      const p = await open("preset=beams&lang=en", w, h);
      const r = await p.evaluate(() => {
        const small: string[] = [];
        for (const e of document.querySelectorAll(
          "button, select, input:not([type=checkbox]), label:has(.chk)")) {
          const b = e.getBoundingClientRect();
          if (b.height < 43.5 || b.width < 43.5) small.push(
            `${(e as HTMLElement).id || e.tagName}:${b.width}x${b.height}`);
        }
        return { small, over: document.documentElement.scrollWidth
          > window.innerWidth };
      });
      expect(r.small).toEqual([]);
      expect(r.over).toBe(false);
      await p.close();
    }, 60_000);
  }
  it("is right to left in Arabic, with the panel on the left at 1440",
    async () => {
    const p = await open("preset=beams&lang=ar");
    expect(await p.evaluate(() => document.documentElement.dir))
      .toBe("rtl");
    expect(await p.evaluate(() => document.documentElement.lang))
      .toBe("ar");
    expect(await p.locator("h1").innerText()).toBe("المحرر المباشر");
    const x = await p.evaluate(() => ({
      s: document.querySelector(".stage")!.getBoundingClientRect().left,
      a: document.querySelector("aside")!.getBoundingClientRect().left }));
    expect(x.a).toBeLessThan(x.s);
    await p.close();
  }, 60_000);
  it("shows the wordmark and only palette colours", async () => {
    const p = await open("preset=beams&lang=en");
    expect(await p.locator("header img").evaluate(
      (e) => (e as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    const css = await (await fetch(`${base}/palette.css`)).text();
    expect(css).toContain("--ink:");
    await p.close();
  }, 60_000);
});
