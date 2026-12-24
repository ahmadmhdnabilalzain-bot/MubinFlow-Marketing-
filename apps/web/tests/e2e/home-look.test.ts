// The client home's "first" look points, each held by what a real
// browser does on the seeded example client. HOME_LOOK_REPORT=<file>
// writes the measured frame times.
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { chromium, signInAs, startApp, type Server } from "./kit";

const WEB = path.resolve(import.meta.dirname, "../..");
const FILM = "reel";
type Held = { continue(): Promise<void> };
const PIECES = /\/client\/messages\/piece\//;
let server: Server;
let browser: Awaited<ReturnType<typeof chromium.launch>>;
let page: import("playwright").Page;

function seeded(): string {
  const art = mkdtempSync(path.join(tmpdir(), "art-"));
  const clip = spawnSync("ffmpeg", ["-v", "error", "-f", "lavfi", "-i",
    "testsrc2=size=360x640:rate=24", "-t", "2", "-pix_fmt", "yuv420p",
    "-c:v", "libvpx-vp9", "-f", "mp4", path.join(art, `${FILM}.mp4`)],
  { encoding: "utf8" });
  if (clip.status !== 0) throw new Error(clip.stderr);
  const r = spawnSync("npx", ["tsx", "scripts/showcase/seed.ts"], {
    cwd: WEB, encoding: "utf8",
    env: { ...process.env, SHOWCASE_ART: art } });
  const folder = /^FOLDER (.+)$/m.exec(r.stdout)?.[1];
  if (!folder) throw new Error(r.stderr || r.stdout);
  return folder;
}

beforeAll(async () => {
  const folder = seeded();
  server = await startApp(folder, 3391, { MARKETING_SIGNUP: "scripted",
    MARKETING_SERVICE_FOLDER: folder });
  browser = await chromium.launch();
  page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await signInAs(page, server.url, "owner");
}, 400_000);
afterAll(async () => {
  await browser?.close();
  await server?.stop();
});

const home = async () => {
  await page.goto(`${server.url}/client`);
  await page.waitForSelector("[data-testid=home-lead] img");
  await page.waitForLoadState("networkidle");
};
const viewer = () => page.locator("[data-testid=home-viewer]");
const shownKey = () => viewer().locator("figure").getAttribute("data-key");
const style = (sel: string, name: string, pseudo?: string) =>
  page.locator(sel).first().evaluate((el: Element,
    a: { name: string; pseudo: string }) => getComputedStyle(el,
    a.pseudo || null).getPropertyValue(a.name),
  { name, pseudo: pseudo ?? "" });

describe("a pressed picture", () => {
  it("opens full screen in place, moves by key and swipe, goes back",
    async () => {
      await home();
      const first = page.locator("[data-testid=home-piece] a").first();
      const key = await first.getAttribute("data-view");
      await first.click();
      await viewer().locator("figure").waitFor();
      expect(new URL(page.url()).pathname).toBe("/client");
      expect(await shownKey()).toBe(key);
      const wide = await viewer().locator(".home-view-box").boundingBox();
      expect(wide!.height).toBeGreaterThan(600);
      await page.keyboard.press("ArrowRight");
      expect(await shownKey()).not.toBe(key);
      await page.keyboard.press("ArrowLeft");
      expect(await shownKey()).toBe(key);
      await page.mouse.move(800, 400);
      await page.mouse.down();
      await page.mouse.move(560, 405);
      await page.mouse.up();
      expect(await shownKey()).not.toBe(key);
      await page.keyboard.press("Escape");
      await viewer().waitFor({ state: "hidden" });
    });
  it("asks the browser for a view transition", async () => {
    await home();
    await page.evaluate(() => {
      const real = document.startViewTransition.bind(document);
      let n = 0;
      document.startViewTransition = ((cb: () => void) => {
        document.body.dataset["moves"] = String(++n);
        return real(cb);
      }) as typeof document.startViewTransition;
    });
    await page.locator("[data-testid=home-piece] a").first().click();
    await viewer().locator("figure").waitFor();
    await page.locator(".home-close").click();
    await viewer().waitFor({ state: "hidden" });
    expect(await page.evaluate(() => document.body.dataset["moves"]))
      .toBe("2");
  });
  it("has the neighbours decoded before they are asked for", async () => {
    await home();
    await page.locator("[data-testid=home-piece] a").first().click();
    await page.waitForFunction(() => document.querySelector<HTMLElement>(
      "[data-testid=home-viewer]")!.dataset["decoded"]!.split(" ")
      .filter(Boolean).length >= 2, null, { timeout: 60_000 });
  });
  it("plays a film on its own bar, worked by keyboard", async () => {
    await home();
    await page.locator("[data-testid=home-piece][data-shape=film] a")
      .first().click();
    const film = viewer().locator("video");
    await film.waitFor();
    expect(await film.getAttribute("controls")).toBeNull();
    const play = viewer().locator("[data-testid=film-bar] button");
    for (let i = 0; i < 8; i += 1) {
      if (await play.evaluate((el: Element) =>
        el === document.activeElement)) break;
      await page.keyboard.press("Tab");
    }
    expect(await style("[data-testid=film-bar] button", "outline-style"))
      .not.toBe("none");
    await page.keyboard.press("Enter");
    await page.waitForFunction(() => {
      const v = document.querySelector("video")!;
      return v.currentTime > 0;
    });
  });
});

describe("the home's surfaces and motion", () => {
  it("serves AVIF in the size asked for", async () => {
    await home();
    const src = await page.locator("[data-testid=home-piece] img")
      .first().getAttribute("src");
    const got = await page.evaluate(async (u: string) => {
      const r = await fetch(`${u}${u.includes("?") ? "&" : "?"}w=320`,
        { headers: { accept: "image/avif" } });
      const b = await createImageBitmap(await r.blob());
      return [r.headers.get("content-type"), b.width];
    }, src!);
    expect(got[0]).toBe("image/avif");
    expect(got[1]).toBeLessThanOrEqual(320);
  });
  it("shows a blurred stand-in, then fades the picture in", async () => {
    await home();
    expect(await style("[data-testid=home-piece] a", "background-image"))
      .toContain("data:image/webp");
    expect(await style("[data-testid=home-piece] img",
      "transition-duration")).toContain("0.2s");
    const slow = await browser.newContext();
    await slow.addCookies(await page.context().cookies());
    const p = await slow.newPage();
    await p.route(/\/client\/messages\/piece\//, async (r: Held) => {
      await new Promise((ok) => setTimeout(ok, 6000));
      await r.continue();
    });
    await p.goto(`${server.url}/client`, { waitUntil: "commit" });
    await p.waitForSelector("img[data-pending]", { state: "attached" });
    await slow.close();
  });
  it("tracks small labels, not Arabic ones", async () => {
    await home();
    const size = parseFloat(await style("p.home-label", "font-size"));
    expect(parseFloat(await style("p.home-label", "letter-spacing")))
      .toBeCloseTo(size * 0.08, 1);
  });
  it("leans the main button to the pointer, never on a phone",
    async () => {
      await home();
      const lean = () => page.locator("[data-pull]")
        .evaluate((el: HTMLElement) =>
        el.style.getPropertyValue("--pull-x"));
      const b = (await page.locator("[data-pull]").boundingBox())!;
      await page.mouse.move(b.x + b.width - 2, b.y + b.height / 2);
      await page.waitForTimeout(600);
      expect(parseFloat(await lean())).toBeGreaterThan(3);
      const phone = await browser.newContext({ hasTouch: true,
        isMobile: true, viewport: { width: 390, height: 844 } });
      await phone.addCookies(await page.context().cookies());
      const p = await phone.newPage();
      await p.goto(`${server.url}/client`);
      await p.waitForSelector("[data-pull]");
      await p.locator("[data-pull]").dispatchEvent("pointermove",
        { clientX: 300, clientY: 500, bubbles: true });
      await p.waitForTimeout(600);
      expect(await p.locator("[data-pull]").getAttribute("style") ?? "")
        .not.toContain("--pull-x");
      await phone.close();
    });
  it("lights the edge nearest the pointer", async () => {
    await home();
    const frame = page.locator("[data-testid=home-lead] a");
    await frame.hover({ position: { x: 20, y: 30 } });
    expect(parseFloat(await frame.evaluate((el: HTMLElement) => el.style
      .getPropertyValue("--mx")))).toBeCloseTo(20, 0);
    await page.waitForTimeout(300);
    expect(await style("[data-testid=home-lead] a", "opacity",
      "::before")).toBe("1");
  });
  it("blurs through its glass", async () => {
    await home();
    expect(await style("[data-testid=home-piece] .home-glass",
      "backdrop-filter")).toContain("blur(16px)");
  });
  it("rolls the figure's digits into place", async () => {
    await home();
    expect(await style("[data-testid=home-trend] .home-digit",
      "animation-name", "::before")).toBe("home-roll");
  });
  it("says one number for one figure", async () => {
    await home();
    const chart = await page.locator("[data-testid=home-trend] .sr-only")
      .textContent();
    const card = await page.locator(".home-scroll .sr-only").first()
      .textContent();
    expect(chart).toBe(card);
  });
  it("arrives by the scroll in the lower sections", async () => {
    await home();
    expect(await page.locator(".home-scroll").count()).toBe(3);
    expect(await style(".home-scroll", "animation-timeline"))
      .toContain("view()");
  });
  it("fetches the pictures below before they are reached", async () => {
    await page.setViewportSize({ width: 390, height: 844 });
    await home();
    expect(await page.locator("[data-testid=home-piece] img")
      .last().getAttribute("loading")).toBe("eager");
    await page.setViewportSize({ width: 1440, height: 900 });
  });
  it("leads with at least half a phone's screen", async () => {
    await page.setViewportSize({ width: 390, height: 844 });
    await home();
    const lead = await page.locator("[data-testid=home-lead] a")
      .boundingBox();
    await page.setViewportSize({ width: 1440, height: 900 });
    expect(lead!.height).toBeGreaterThanOrEqual(422);
  });
  it("shows the figure's digits whole and in order in Arabic", async () => {
    await page.goto(`${server.url}/client?lang=ar`);
    await page.waitForSelector(".home-digit");
    const digit = ".home-digit";
    expect(await style(digit, "line-height", "::before"))
      .toBe(await style(digit, "font-size", "::before"));
    const lefts = await page.locator(".home-digits").first()
      .evaluate((el: Element) => [...el.children]
        .map((c) => c.getBoundingClientRect().left));
    expect(lefts).toEqual([...lefts].sort((x, y) => x - y));
    await page.goto(`${server.url}/client?lang=en`);
  });
  it("sets a phone's month two by two, none twice the width", async () => {
    await page.setViewportSize({ width: 390, height: 844 });
    await home();
    const widths = await page.locator("[data-testid=home-piece]")
      .evaluateAll((all: Element[]) => all.map((e) =>
        Math.round(e.getBoundingClientRect().width)));
    await page.setViewportSize({ width: 1440, height: 900 });
    expect(new Set(widths).size).toBe(1);
  });
  it("draws one corner: every layer of a picture takes its shape",
    async () => {
      await home();
      const shape = await style(".home-frame", "corner-shape");
      for (const [sel, pseudo] of [[".home-frame", "::before"],
        [".home-frame", "::after"], [".home-clip", undefined]]) {
        expect(await style(sel!, "corner-shape", pseudo)).toBe(shape);
      }
      // the waiting mark stays a circle
      expect(await style(".home-frame > .home-glass", "corner-shape"))
        .toBe("superellipse(1)"); // how "round" computes
    });
  it("says on a phone's first view, under the picture, what waits",
    async () => {
      await page.setViewportSize({ width: 390, height: 844 });
      await home();
      const box = (sel: string) => page.locator(sel).first()
        .evaluate((el: Element) => {
          const r = el.getBoundingClientRect();
          return { top: r.top, bottom: r.bottom };
        });
      const lead = await box("[data-testid=home-lead]");
      const status = await box("[data-testid=home-status]");
      expect(status.top).toBeGreaterThanOrEqual(lead.bottom);
      expect(status.top).toBeLessThan((await box("h1")).top);
      // the heading of what waits is above the bottom bar
      expect((await box("[data-testid=home-status] h2")).bottom)
        .toBeLessThan(844 - 60);
      await page.setViewportSize({ width: 1440, height: 900 });
    });

  it.each([[1440, 900], [1280, 800]])(
    "stands the header on the page's edges, captions on one line, the "
      + "column on the picture (%i)", async (width, height) => {
      await page.setViewportSize({ width, height });
      await home();
      const box = (sel: string) => page.locator(sel).first()
        .evaluate((el: Element) => {
          const r = el.getBoundingClientRect();
          return { left: r.left, right: r.right, bottom: r.bottom };
        });
      const head = await box("header > div");
      const own = await box(".home-look");
      expect(Math.abs(head.left - own.left)).toBeLessThan(2);
      expect(Math.abs(head.right - own.right)).toBeLessThan(2);
      const captions = await page.locator(
        ":is([data-testid=home-piece], [data-testid=home-lead]) > p")
        .evaluateAll((all: Element[]) => all.map((e) => ({
          lines: Math.round(e.getBoundingClientRect().height
            / parseFloat(getComputedStyle(e).lineHeight)),
          over: e.scrollWidth - e.clientWidth,
          wide: e.scrollWidth, room: e.clientWidth })));
      for (const c of captions) {
        expect(c.lines, JSON.stringify(captions)).toBe(1);
        expect(c.over, JSON.stringify(captions)).toBeLessThanOrEqual(0);
      }
      // what waits follows the steps, 40 px under them
      const edge = (sel: string, side: "top" | "bottom") => page.locator(sel)
        .first().evaluate((el: Element, k: "top" | "bottom") =>
          el.getBoundingClientRect()[k], side);
      expect(Math.abs(await edge("[data-testid=home-status]", "top")
        - await edge("[data-testid=home-hero]", "bottom") - 40))
        .toBeLessThan(2);
      // a long action wraps inside its column
      const right = (sel: string) => page.locator(sel).first()
        .evaluate((el: Element) => el.getBoundingClientRect().right);
      expect(await right(".home-pull"))
        .toBeLessThanOrEqual(await right('[data-testid="home-status"]'));
      // and the reach shares the bottom edge of the month's row
      const bottom = (sel: string) => page.locator(sel).first()
        .evaluate((el: Element) => el.getBoundingClientRect().bottom);
      expect(Math.abs(await bottom('[data-testid="home-trend"]')
        - await bottom(".home-row .home-label"))).toBeLessThan(3);
      await page.setViewportSize({ width: 1440, height: 900 });
    });
  it("waits in the home's own shape", async () => {
    await home();
    await page.locator('a[href="/client/plan"]').first().click();
    await page.waitForURL(/\/client\/plan/);
    const seen = page.waitForSelector("[data-testid=home-skeleton]",
      { state: "attached", timeout: 60_000 });
    await page.route(/\/client(\?|$)/, async (r: Held) => {
      await new Promise((ok) => setTimeout(ok, 3000));
      await r.continue();
    });
    await page.locator('a[href="/client"]').first().click();
    await seen;
    await page.unrouteAll({ behavior: "wait" });
  });
  it("keeps its frames on a throttled machine", async () => {
    const report: string[] = [];
    for (const [name, viewport, rate] of [["laptop",
      { width: 1280, height: 800 }, 4], ["phone",
      { width: 390, height: 844 }, 4]] as const) {
      await page.setViewportSize(viewport);
      await home();
      const cdp = await page.context().newCDPSession(page);
      await cdp.send("Emulation.setCPUThrottlingRate", { rate });
      const gaps = await page.evaluate(() => new Promise<number[]>(
        (done) => {
          const all: number[] = [];
          let last = performance.now();
          const tick = (now: number) => {
            all.push(now - last);
            last = now;
            scrollBy(0, 12);
            if (all.length < 120) requestAnimationFrame(tick);
            else done(all.slice(5));
          };
          requestAnimationFrame(tick);
        }));
      await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
      await cdp.detach();
      gaps.sort((a: number, b: number) => a - b);
      const at = (q: number) => gaps[Math.floor(gaps.length * q)]!;
      report.push(`${name} ${viewport.width} cpu/${rate}: median `
        + `${at(0.5).toFixed(1)} ms, 95th ${at(0.95).toFixed(1)} ms`);
      expect(at(0.5)).toBeLessThan(34);
    }
    const out = process.env["HOME_LOOK_REPORT"];
    if (out) writeFileSync(out, `${report.join("\n")}\n`);
    console.log(report.join("\n"));
  });
});
