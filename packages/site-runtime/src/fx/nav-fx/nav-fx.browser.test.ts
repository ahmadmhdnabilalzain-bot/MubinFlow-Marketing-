import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { chromium, type Browser, type BrowserContextOptions, type Page }
  from "playwright-core";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { findChromium } from "../../../../site-look/src/chromium";
import { buildLab } from "./fixture";

let browser: Browser, url: string;
beforeAll(async () => {
  url = "file://" + await buildLab(mkdtempSync(join(tmpdir(), "navfx-")));
  const exe = findChromium();
  browser = await chromium.launch({ ...(exe ? { executablePath: exe } : {}),
    args: ["--no-sandbox"] });
});
afterAll(async () => { await browser.close(); });

async function open(q = "", ctx: BrowserContextOptions = {}, init = "") {
  const c = await browser.newContext({
    viewport: { width: 1440, height: 900 }, ...ctx });
  if (init) await c.addInitScript(init);
  const p = await c.newPage();
  const errors: string[] = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto(url + q);
  return { c, p, errors };
}
const focusId = (p: Page) => p.evaluate(() =>
  (document.activeElement as HTMLElement).getAttribute("href"));
const scales = (p: Page, id: string) => p.evaluate((i) =>
  Array.from(document.querySelectorAll<HTMLElement>(`#${i} a`))
    .map((a) => a.style.transform), id);
const num = (t: string) => Number(/scale\(([\d.]+)\)/.exec(t)?.[1] ?? NaN);

describe("keyboard reaches every item", () => {
  for (const id of ["dock", "goo", "flow"]) {
    it(`${id}: Tab visits five, arrows move between them`, async () => {
      const { c, p, errors } = await open();
      await p.evaluate((i) => document.querySelector<HTMLElement>(
        `#${i}`)!.previousElementSibling!.setAttribute("tabindex", "-1"), id);
      await p.focus(`#${id} a`);
      const seen = [await focusId(p)];
      for (let i = 0; i < 4; i++) {
        await p.keyboard.press("Tab"); seen.push(await focusId(p));
      }
      expect(seen).toEqual([0, 1, 2, 3, 4].map((i) => `#${id}-${i}`));
      await p.keyboard.press("Home");
      expect(await focusId(p)).toBe(`#${id}-0`);
      await p.keyboard.press("ArrowRight");
      expect(await focusId(p)).toBe(`#${id}-1`);
      await p.keyboard.press("End");
      expect(await focusId(p)).toBe(`#${id}-4`);
      expect(errors).toEqual([]);
      await c.close();
    });
  }
});

describe("dock magnification", () => {
  it("swells toward the pointer and settles back", async () => {
    const { c, p } = await open();
    const b = (await p.locator("#dock a").nth(2).boundingBox())!;
    await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
    const s = (await scales(p, "dock")).map(num);
    expect(s[2]).toBeGreaterThan(1.5);
    expect(s[2]).toBeGreaterThan(s[1]!);
    expect(s[0]).toBeLessThan(s[1]!);
    await p.mouse.move(5, 5);
    expect((await scales(p, "dock")).every((t) => num(t) === 1))
      .toBe(true);
    await c.close();
  });
  it("magnifies the focused item for keyboard users", async () => {
    const { c, p } = await open();
    await p.focus("#dock a >> nth=3");
    expect(num((await scales(p, "dock"))[3]!)).toBe(1.7);
    await c.close();
  });
  it("is off for a coarse pointer", async () => {
    const { c, p } = await open("", { hasTouch: true, isMobile: true });
    const r = await p.evaluate(() => ({
      mag: (window as never as { __nf: { dock: { magnifies: boolean } } })
        .__nf.dock.magnifies, coarse: matchMedia("(pointer: coarse)").matches,
    }));
    expect(r).toEqual({ mag: false, coarse: true });
    expect((await scales(p, "dock")).every((t) => t === "")).toBe(true);
    await c.close();
  });
  it("is off for reduced motion", async () => {
    const { c, p } = await open("", { reducedMotion: "reduce" });
    await p.mouse.move(300, 160);
    expect((await scales(p, "dock")).every((t) => t === "")).toBe(true);
    await c.close();
  });
});

describe("gooey", () => {
  const mode = (p: Page) => p.evaluate(() => {
    const g = (window as never as { __nf: { goo: { mode: string } } }).__nf;
    const layer = document.querySelector<HTMLElement>(".nf-goo-layer")!;
    return { mode: g.goo.mode, filter: layer.style.filter,
      blobs: layer.children.length };
  });
  it("uses the goo filter and two blobs when supported", async () => {
    const { c, p } = await open();
    const m = await mode(p);
    expect(m.mode).toBe("goo");
    expect(m.filter).toMatch(/^url\(/);
    expect(m.blobs).toBe(2);
    await c.close();
  });
  it("has a plain pill with no filter when unsupported", async () => {
    const { c, p } = await open("", {},
      "CSS.supports = () => false;");
    expect(await mode(p)).toEqual({ mode: "plain", filter: "", blobs: 1 });
    await p.hover("#goo a >> nth=3");
    const t = await p.locator(".nf-goo-blob").evaluate((e) =>
      (e as HTMLElement).style.transform);
    expect(t).toMatch(/translate\(\d/);
    await c.close();
  });
  it("is plain and instant for reduced motion", async () => {
    const { c, p } = await open("", { reducedMotion: "reduce" });
    expect((await mode(p)).mode).toBe("plain");
    expect(await p.locator(".nf-goo-blob").evaluate((e) =>
      (e as HTMLElement).style.transition)).toBe("none");
    await c.close();
  });
});

describe("right-to-left order", () => {
  it("lays out right to left and arrows follow reading order", async () => {
    const { c, p } = await open("?lang=ar");
    const xs = await p.$$eval("#goo a", (a) =>
      a.map((e) => e.getBoundingClientRect().left));
    expect(xs[0]).toBeGreaterThan(xs[4]!);
    await p.focus("#goo a >> nth=0");
    await p.keyboard.press("ArrowLeft");
    expect(await focusId(p)).toBe("#goo-1");
    await p.keyboard.press("ArrowRight");
    expect(await focusId(p)).toBe("#goo-0");
    await p.waitForTimeout(700);
    const blob = await p.locator(".nf-goo-blob").first().evaluate((e) =>
      (e as HTMLElement).getBoundingClientRect().left);
    const first = await p.locator("#goo a").first().evaluate((e) =>
      e.getBoundingClientRect().left);
    expect(Math.abs(blob - first)).toBeLessThan(2);
    await c.close();
  });
  it("runs the flowing marquee the other way", async () => {
    const en = await open();
    const ar = await open("?lang=ar");
    const dir = (p: Page) => p.locator(".nf-flow-track").first().evaluate(
      (e) => getComputedStyle(e).animationDirection);
    expect(await dir(en.p)).toBe("normal");
    expect(await dir(ar.p)).toBe("reverse");
    await en.c.close(); await ar.c.close();
  });
});

describe("flowing menu", () => {
  it("enters by the edge the pointer came in by", async () => {
    const { c, p } = await open();
    const b = (await p.locator("#flow a").nth(1).boundingBox())!;
    const edge = () => p.locator("#flow a").nth(1)
      .getAttribute("data-flow-edge");
    await p.mouse.move(b.x + 40, b.y - 30);
    await p.mouse.move(b.x + 40, b.y + 4);
    expect(await edge()).toBe("top");
    await p.mouse.move(b.x + 40, b.y + b.height - 4);
    await p.mouse.move(b.x + 40, b.y + b.height + 40);
    expect(await edge()).toBe("bottom");
    await c.close();
  });
  it("shows a still highlight under reduced motion", async () => {
    const { c, p } = await open("", { reducedMotion: "reduce" });
    await p.focus("#flow a >> nth=2");
    const o = await p.locator("#flow a").nth(2).locator(".nf-flow-over")
      .evaluate((e) => ({ v: getComputedStyle(e).visibility,
        t: (e as HTMLElement).style.transition,
        a: getComputedStyle(e.firstElementChild!).animationName }));
    expect(o).toEqual({ v: "visible", t: "none", a: "none" });
    await c.close();
  });
});
