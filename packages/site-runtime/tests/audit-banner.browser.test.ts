import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Browser } from "playwright-core";
import { launch, serve, type Site } from "./serve";
import { langOf } from "../src/consent/state";

let site: Site, browser: Browser;
beforeAll(async () => { site = await serve(); browser = await launch(); });
afterAll(async () => { await browser.close(); site.close(); });

describe("withdrawing a choice", () => {
  it("is still withdrawn on the next page", async () => {
    const c = await browser.newContext();
    const p = await c.newPage();
    const ready = () => p.waitForFunction(() => (window as never as
      { __cs?: unknown }).__cs);
    await p.goto(`${site.url}/consent.en.html`);
    await ready();
    await p.getByRole("button", { name: "Accept all" }).first().click();
    await p.waitForFunction(() => document.cookie.includes("mf_consent"));
    await p.evaluate(() => {
      const w = window as never as { __cs: { store: { set(s: unknown): void };
        }; };
      w.__cs.store.set({ version: 1, decided: false, at: null, categories:
        { necessary: true, analytics: false, marketing: false,
          preferences: false } });
    });
    await p.reload();
    await ready();
    const got = await p.evaluate(() => [
      (window as never as { __ads?: number }).__ads ?? 0,
      (window as never as { __cs: { store: { allows(c: string): boolean } } })
        .__cs.store.allows("marketing")]);
    expect(got).toEqual([0, false]);
    await c.close();
  });
});

describe("the banner's language", () => {
  it("reads any Arabic page as Arabic", () => {
    for (const t of ["ar", "ar-AE", "AR-ae"]) expect(langOf(t)).toBe("ar");
    for (const t of ["en", "en-AE", "", "arc"]) expect(langOf(t)).toBe("en");
  });
});
