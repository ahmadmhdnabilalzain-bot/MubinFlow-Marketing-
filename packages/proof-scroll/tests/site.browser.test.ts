import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { chromium, type Browser } from "playwright-core";
import { findChromium } from "../../site-look/src/chromium";
import { serve, type Served } from "../../site-judge/src/server";
import { buildSite } from "../scripts/build";

let srv: Served, b: Browser;
beforeAll(async () => {
  srv = await serve(await buildSite());
  const exe = findChromium();
  b = await chromium.launch({ ...(exe ? { executablePath: exe } : {}),
    args: ["--no-sandbox"] });
});
afterAll(async () => { await b.close(); await srv.close(); });

const mode = (p: import("playwright-core").Page) => p.evaluate(() =>
  (window as never as { __proof: { mode: string } }).__proof.mode);

describe("built site", () => {
  it("runs native timelines and pins the notes", async () => {
    const p = await (await b.newContext({ viewport: { width: 1440,
      height: 900 } })).newPage();
    const errs: string[] = [];
    p.on("pageerror", (e) => errs.push(e.message));
    await p.goto(srv.url);
    await p.waitForFunction(() => "__proof" in window);
    expect(await mode(p)).toBe("native");
    await p.evaluate(() => {
      const s = document.getElementById("pin")!;
      scrollTo(0, s.offsetTop + (s.offsetHeight - innerHeight) / 2);
    });
    await p.waitForTimeout(300);
    const top = await p.locator("#pin-in").evaluate((e) =>
      e.getBoundingClientRect().top);
    expect(Math.abs(top)).toBeLessThan(2);
    expect(errs).toEqual([]);
  });
  it("redirects ?lang=ar to the right-to-left page", async () => {
    const p = await (await b.newContext()).newPage();
    await p.goto(srv.url.replace(/\/$/, "") + "/?lang=ar");
    expect(await p.evaluate(() => document.documentElement.dir))
      .toBe("rtl");
  });
  it("shows everything, unpinned, under reduced motion", async () => {
    const p = await (await b.newContext({ reducedMotion: "reduce",
      viewport: { width: 1440, height: 900 } })).newPage();
    await p.goto(srv.url);
    await p.waitForFunction(() => "__proof" in window);
    expect(await mode(p)).toBe("still");
    expect(await p.locator("#pin").evaluate((e) =>
      e.getBoundingClientRect().height)).toBeLessThan(1500);
    expect(await p.locator("[data-note]").first().evaluate((e) =>
      getComputedStyle(e).opacity)).toBe("1");
  });
});
