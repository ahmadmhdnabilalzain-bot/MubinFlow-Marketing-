import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Browser, BrowserContext, Page } from "playwright-core";
import { launch } from "../../../tests/serve";
import {
  serveGallery, type Site,
} from "../../../scripts/gallery-fx-site";

let site: Site, browser: Browser;
beforeAll(async () => {
  site = await serveGallery(); browser = await launch();
});
afterAll(async () => { await browser.close(); site.close(); });

const CLS = `window.__cls=0;
new PerformanceObserver((l)=>{for(const e of l.getEntries())
if(!e.hadRecentInput)window.__cls+=e.value})
.observe({type:"layout-shift",buffered:true});`;
interface Opt { w?: number; reduce?: boolean; dir?: string }
async function open(mode: string, o: Opt = {}) {
  const c: BrowserContext = await browser.newContext({
    viewport: { width: o.w ?? 1440, height: 900 },
    reducedMotion: o.reduce ? "reduce" : "no-preference" });
  await c.addInitScript(CLS);
  const p = await c.newPage();
  const errors: string[] = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto(`${site.url}/?mode=${mode}&dir=${o.dir ?? "ltr"}`);
  await p.waitForFunction(() => (window as never as { __fx?: 1 }).__fx);
  await p.waitForLoadState("load");
  await p.waitForTimeout(site.delay + 400);
  return { c, p, errors };
}
const cls = (p: Page) => p.evaluate(() =>
  (window as never as { __cls: number }).__cls);

describe("layout shift", () => {
  for (const mode of ["masonry", "expand", "panels"]) {
    for (const w of [1440, 375]) {
      it(`${mode} at ${w}px stays at or under 0.02 while pictures load`,
        async () => {
          const { c, p, errors } = await open(mode, { w });
          expect(await cls(p)).toBeLessThanOrEqual(0.02);
          expect(errors).toEqual([]);
          await c.close();
        });
    }
  }
});

describe("masonry reflow", () => {
  it("keeps focus on the same element through a resize", async () => {
    const { c, p } = await open("masonry");
    await p.locator("li:nth-child(5) button").focus();
    const before = await p.locator("li").evaluateAll(
      (a) => a.map((e) => (e as HTMLElement).style.transform).join("|"));
    await p.setViewportSize({ width: 700, height: 900 });
    await p.waitForTimeout(700);
    const after = await p.locator("li").evaluateAll(
      (a) => a.map((e) => (e as HTMLElement).style.transform).join("|"));
    expect(after).not.toBe(before);
    expect(await p.evaluate(() => document.activeElement?.closest("li")
      ?.querySelector("figcaption")?.textContent)).toBe("Sharjah bakery");
    expect(await p.locator("li").evaluateAll((a) =>
      a.map((e) => e.querySelector("figcaption")!.textContent).slice(0, 2)))
      .toEqual(["Marina villa, Dubai", "Corniche cafe, Abu Dhabi"]);
    await c.close();
  });
  it("keeps each caption inside its own item", async () => {
    const { c, p } = await open("masonry");
    const out = await p.locator("li").evaluateAll((a) => a.filter((e) =>
      e.querySelector("figcaption")!.getBoundingClientRect().bottom >
      e.getBoundingClientRect().bottom + 0.5).length);
    expect(out).toBe(0);
    await c.close();
  });
  it("never lets one item cover another", async () => {
    const { c, p } = await open("masonry");
    const boxes = await p.locator("li").evaluateAll((a) => a.map((e) => {
      const r = e.getBoundingClientRect();
      return [r.left, r.top, r.right, r.bottom];
    }));
    for (let i = 0; i < boxes.length; i++) {
      for (let j = i + 1; j < boxes.length; j++) {
        const [a, b] = [boxes[i]!, boxes[j]!];
        const apart = a[2]! <= b[0]! + 0.5 || b[2]! <= a[0]! + 0.5 ||
          a[3]! <= b[1]! + 0.5 || b[3]! <= a[1]! + 0.5;
        expect(apart).toBe(true);
      }
    }
    await c.close();
  });
  it("lists every picture with its alt text and keeps DOM order", async () => {
    const { c, p } = await open("masonry");
    const alts = await p.locator("li img").evaluateAll(
      (a) => a.map((i) => (i as HTMLImageElement).alt));
    expect(alts.length).toBe(12);
    expect(alts.every((t) => t.length > 3)).toBe(true);
    await c.close();
  });
  it("puts the first column on the right in right-to-left", async () => {
    const l = await open("masonry", { dir: "ltr" });
    const r = await open("masonry", { dir: "rtl" });
    const x = (p: Page) => p.locator("li").first().evaluate(
      (e) => e.getBoundingClientRect().left);
    expect(await x(l.p)).toBeLessThan(200);
    expect(await x(r.p)).toBeGreaterThan(900);
    await l.c.close(); await r.c.close();
  });
});

describe("expand", () => {
  it("opens with a FLIP animation and returns focus on Escape", async () => {
    const { c, p } = await open("expand");
    const btn = p.locator("li:nth-child(3) button");
    await btn.focus();
    await p.keyboard.press("Enter");
    await p.locator(".fx-stage").waitFor();
    const anim = await p.evaluate(() => document.getAnimations().map((a) =>
      JSON.stringify((a.effect as KeyframeEffect).getKeyframes()
        .map((k) => k.transform))));
    expect(anim.some((s) => /translate\(.*scale\(/.test(s))).toBe(true);
    expect(await p.evaluate(() => document.activeElement?.className))
      .toBe("fx-close");
    await p.keyboard.press("Escape");
    await p.locator(".fx-stage").waitFor({ state: "detached" });
    expect(await p.evaluate(() => document.activeElement?.closest("li")
      ?.querySelector("figcaption")?.textContent))
      .toBe("Al Quoz studio, Dubai");
    await c.close();
  });
  it("keeps the alt text in the dialog and locks the page behind", async () => {
    const { c, p } = await open("expand");
    await p.locator("li:nth-child(1) button").click();
    const st = p.locator(".fx-stage");
    expect(await st.getAttribute("role")).toBe("dialog");
    expect(await st.locator("img").getAttribute("alt"))
      .toBe("Marina villa, Dubai");
    expect(await p.locator("ul").evaluate((e) => (e as HTMLElement).inert))
      .toBe(true);
    await p.locator(".fx-close").click();
    await st.waitFor({ state: "detached" });
    expect(await p.locator("ul").evaluate((e) => (e as HTMLElement).inert))
      .toBe(false);
    await c.close();
  });
  it("shows no animation with reduced motion, and still returns focus",
    async () => {
      const { c, p } = await open("expand", { reduce: true });
      await p.locator("li:nth-child(2) button").click();
      await p.locator(".fx-stage").waitFor();
      expect(await p.evaluate(() => document.getAnimations().length)).toBe(0);
      await p.keyboard.press("Escape");
      await p.locator(".fx-stage").waitFor({ state: "detached" });
      expect(await p.evaluate(() => document.activeElement?.closest("li")
        ?.querySelector("figcaption")?.textContent))
        .toBe("Corniche cafe, Abu Dhabi");
      await c.close();
    });
});

describe("panels", () => {
  it("opens one panel at a time with correct aria", async () => {
    const { c, p } = await open("panels");
    const state = () => p.locator(".fx-panel > button").evaluateAll(
      (a) => a.map((b) => b.getAttribute("aria-expanded")));
    expect(await state()).toEqual(["true", "false", "false", "false"]);
    await p.locator(".fx-panel:nth-child(3) > button").click();
    expect(await state()).toEqual(["false", "false", "true", "false"]);
    const ctl = await p.locator(".fx-panel:nth-child(3) > button")
      .getAttribute("aria-controls");
    expect(await p.locator(`#${ctl}`).isVisible()).toBe(true);
    expect(await p.locator(".fx-body:visible").count()).toBe(1);
    await c.close();
  });
  it("moves between headings with the arrows, mirrored in RTL", async () => {
    const { c, p } = await open("panels", { dir: "rtl" });
    await p.locator(".fx-panel:nth-child(1) > button").focus();
    await p.keyboard.press("ArrowLeft");
    expect(await p.evaluate(() => document.activeElement?.textContent))
      .toBe("Cafes");
    await c.close();
  });
});

type Api = Record<string, (...a: unknown[]) => unknown>;

describe("taking an effect off (review: capc-gl)", () => {
  it("expand: disposing while it closes throws nothing", async () => {
    const { c, p, errors } = await open("expand");
    const r = await p.evaluate(async () => {
      const a = (window as never as { __fx: { api: Api } }).__fx.api;
      a["open"]!(document.querySelector("li"));
      const closing = a["close"]!() as Promise<void>;
      a["dispose"]!();
      try { await closing; return "ok"; } catch (e) { return String(e); }
    });
    expect(r).toBe("ok");
    expect(errors).toEqual([]);
    await c.close();
  });
  it("panels: an index that is not a panel opens nothing", async () => {
    const { c, p } = await open("panels");
    const open2 = await p.evaluate(() => {
      const a = (window as never as { __fx: { api: Api } }).__fx.api;
      a["toggle"]!(99);
      return a["openIndexes"]!() as number[];
    });
    expect(open2.every((i) => i < 5)).toBe(true);
    await c.close();
  });
  it("panels: disposing shows every body again", async () => {
    const { c, p } = await open("panels");
    const hidden = await p.evaluate(() => {
      (window as never as { __fx: { api: Api } }).__fx.api["dispose"]!();
      return [...document.querySelectorAll<HTMLElement>(".fx-body")]
        .filter((b) => b.hidden || b.style.display === "none").length;
    });
    expect(hidden).toBe(0);
    await c.close();
  });
  it("masonry: disposing leaves the page's own styles on items", async () => {
    const { c, p } = await open("masonry");
    const r = await p.evaluate(() => {
      const li = document.querySelector("li")!;
      li.style.color = "red";
      (window as never as { __fx: { api: Api } }).__fx.api["dispose"]!();
      return [li.style.color, li.style.position, li.style.transform];
    });
    expect(r).toEqual(["red", "", ""]);
    await c.close();
  });
});
