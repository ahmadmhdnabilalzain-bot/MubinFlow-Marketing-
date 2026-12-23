import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Browser, Page } from "playwright-core";
import { NO_WEBGL, launch, serve, type Site } from "./serve";

let site: Site, browser: Browser;
beforeAll(async () => { site = await serve(); browser = await launch(); });
afterAll(async () => { await browser.close(); site.close(); });

async function open(path: string, ctx: Parameters<Browser["newContext"]>[0]
  = {}, init?: string) {
  const c = await browser.newContext(ctx);
  if (init) await c.addInitScript(init);
  const p = await c.newPage();
  const errors: string[] = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto(site.url + path);
  await p.waitForFunction(() => (window as never as { __ix?: unknown }).__ix);
  return { c, p, errors };
}
const has = (p: Page, k: string) => p.evaluate((key) =>
  (window as never as { __ix: Record<string, unknown> }).__ix[key] != null,
  k);

describe("desktop, full motion", () => {
  it("mounts cursor and tilt, and the cursor follows the pointer", async () => {
    const { c, p, errors } = await open("/interact.en.html");
    expect(await has(p, "cursor")).toBe(true);
    expect(await has(p, "tilt")).toBe(true);
    await p.mouse.move(300, 300);
    await p.mouse.move(310, 320);
    await p.waitForTimeout(300);
    expect(await p.locator(".mf-cursor").count()).toBe(1);
    expect(errors).toEqual([]);
    await c.close();
  });
  it("tips the card toward the pointer", async () => {
    const { c, p } = await open("/interact.en.html");
    const r = (await p.locator("#card").boundingBox())!;
    await p.mouse.move(r.x + r.width - 6, r.y + r.height / 2);
    await p.waitForTimeout(500);
    const t = await p.locator("#card").evaluate((e) =>
      (e as HTMLElement).style.transform);
    expect(t).toMatch(/rotateY\([1-9]/);
    await p.mouse.move(2, 2);
    await p.waitForTimeout(1500);
    const flat = await p.locator("#card").evaluate((e) =>
      (e as HTMLElement).style.transform);
    expect(flat).toMatch(/rotateX\(-?0(\.0\d?)?deg\)/);
    await c.close();
  });
  it("pulls the magnetic button and releases it", async () => {
    const { c, p } = await open("/interact.en.html");
    const r = (await p.locator("#mag").boundingBox())!;
    await p.mouse.move(r.x + r.width + 20, r.y + r.height / 2);
    const pulled = await p.locator("#mag").evaluate((e) =>
      (e as HTMLElement).style.transform);
    expect(pulled).toContain("translate");
    await p.mouse.move(1200, 700);
    expect(await p.locator("#mag").evaluate((e) =>
      (e as HTMLElement).style.transform)).toBe("");
    await c.close();
  });
  it("sound is off by default and the toggle works", async () => {
    const { c, p } = await open("/interact.en.html");
    const b = p.locator(".mf-sound");
    expect(await b.getAttribute("aria-pressed")).toBe("false");
    expect(await b.textContent()).toBe("Sound off");
    await b.click();
    expect(await b.getAttribute("aria-pressed")).toBe("true");
    expect(await b.textContent()).toBe("Sound on");
    await c.close();
  });
  it("mounts the image distortion with WebGL", async () => {
    const { c, p } = await open("/interact.en.html");
    expect(await has(p, "distort")).toBe(true);
    await p.mouse.move(100, 400);
    await c.close();
  });
  it("stops the distortion once the picture is off screen", async () => {
    const { c, p } = await open("/interact.en.html");
    const img = p.locator("#pimg");
    await img.scrollIntoViewIfNeeded();
    const r = (await img.boundingBox())!;
    await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2);
    const shown = () => img.evaluate((e) => (e.parentElement!
      .querySelector("canvas") as HTMLElement).style.opacity);
    await expect.poll(shown).toBe("1");
    await img.evaluate((e) => {
      e.parentElement!.style.transform = "translateY(20000px)";
    });
    await expect.poll(shown).toBe("0");
    await c.close();
  });
});

describe("reduced motion", () => {
  it("mounts no cursor, tilt or distortion",
    async () => {
      const { c, p } = await open("/interact.en.html",
        { reducedMotion: "reduce" });
      for (const k of ["cursor", "tilt", "distort"]) {
        expect(await has(p, k)).toBe(false);
      }
      expect(await p.locator(".mf-cursor").count()).toBe(0);
      expect(await has(p, "sound")).toBe(true);
      await c.close();
    });
});

describe("phone", () => {
  it("skips pointer effects on a touch screen", async () => {
    const { c, p } = await open("/interact.en.html",
      { viewport: { width: 390, height: 800 }, hasTouch: true,
        isMobile: true });
    expect(await has(p, "cursor")).toBe(false);
    expect(await has(p, "tilt")).toBe(false);
    const box = (await p.locator(".mf-sound").boundingBox())!;
    expect(box.width).toBeGreaterThanOrEqual(44);
    expect(box.height).toBeGreaterThanOrEqual(44);
    await c.close();
  });
});

describe("no WebGL", () => {
  it("keeps the plain picture and everything else", async () => {
    const { c, p, errors } = await open("/interact.en.html", {}, NO_WEBGL);
    expect(await has(p, "distort")).toBe(false);
    expect(await has(p, "cursor")).toBe(true);
    expect(await p.locator("#pimg").isVisible()).toBe(true);
    expect(errors).toEqual([]);
    await c.close();
  });
});

describe("no IntersectionObserver", () => {
  it("leaves the plain picture, no canvas over it and no error",
    async () => {
      const { c, p, errors } = await open("/interact.en.html", {},
        "delete window.IntersectionObserver;");
      expect(await has(p, "distort")).toBe(false);
      expect(await p.locator("#pimg ~ canvas").count()).toBe(0);
      expect(errors).toEqual([]);
      await c.close();
    });
});

describe("right to left", () => {
  it("places the sound toggle at the inline end (left in Arabic)",
    async () => {
      const { c, p, errors } = await open("/interact.ar.html");
      const b = (await p.locator(".mf-sound").boundingBox())!;
      expect(b.x).toBeLessThan(200);
      expect(await p.locator(".mf-sound").textContent()).toBe("الصوت متوقف");
      expect(errors).toEqual([]);
      await c.close();
    });
});
