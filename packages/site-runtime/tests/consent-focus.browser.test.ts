// The cookie notice takes focus, lets Tab leave and come back, and
// returns focus where it was when it closes (W-WAVE1, motion).
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Browser, Page } from "playwright-core";
import { launch, serve, type Site } from "./serve";

let site: Site, browser: Browser;
beforeAll(async () => { site = await serve(); browser = await launch(); });
afterAll(async () => { await browser.close(); site.close(); });

const at = (p: Page) => p.evaluate(() => {
  const e = document.activeElement!;
  return e.closest("#cc-main") ? "notice" : e.id || e.tagName;
});

// keeps the page busy as the notice is drawn, as a slow device does
const BUSY = `new MutationObserver((_, o) => {
  if (!document.querySelector("#cc-main .cm")) return;
  o.disconnect();
  const t = performance.now(); while (performance.now() - t < 400) {}
}).observe(document, { childList: true, subtree: true });`;

// the page's second look for the notice, late as on a slow device
const LATE = `const later = window.setTimeout;
window.setTimeout = (f, ms, ...a) => later(f, ms === 250 ? 1500 : ms, ...a);`;

describe.each(["en", "ar"])("the notice (%s)", (lang) => {
  it("leaves a visitor alone who has tabbed out of it", async () => {
    const c = await browser.newContext(), p = await c.newPage();
    await p.addInitScript(LATE);
    await p.goto(`${site.url}/consent.${lang}.html`);
    await p.waitForFunction(() => document.activeElement?.closest(
      "#cc-main .cm") != null);
    for (let i = 0; i < 4; i++) await p.keyboard.press("Tab");
    expect(await at(p)).not.toBe("notice");
    await p.waitForTimeout(2000);
    expect(await at(p)).not.toBe("notice");
    await c.close();
  });
  it("takes focus on a busy page too", async () => {
    const c = await browser.newContext(), p = await c.newPage();
    await p.addInitScript(BUSY);
    await p.goto(`${site.url}/consent.${lang}.html`);
    await p.waitForFunction(() => document.activeElement?.closest(
      "#cc-main .cm") != null);
    await c.close();
  });
  it("takes focus, never traps it, and gives it back", async () => {
    const c = await browser.newContext(), p = await c.newPage();
    await p.goto(`${site.url}/consent.${lang}.html`);
    await p.waitForFunction(() => document.activeElement?.closest(
      "#cc-main .cm") != null);
    const seen: string[] = [];
    for (let i = 0; i < 8; i++) {
      await p.keyboard.press("Tab");
      seen.push(await at(p));
    }
    expect(seen).toContain("prefs");
    expect(seen.indexOf("notice", seen.indexOf("prefs")))
      .toBeGreaterThan(-1);
    // go to the page's button, then into the notice, then choose
    await p.locator("#prefs").focus();
    await p.locator("#cc-main .cm .cm__btn").first().focus();
    await p.keyboard.press("Enter");
    await p.waitForFunction(() => document.cookie.includes("mf_consent"));
    await p.waitForTimeout(100);
    expect(await at(p)).toBe("prefs");
    await c.close();
  });
});
