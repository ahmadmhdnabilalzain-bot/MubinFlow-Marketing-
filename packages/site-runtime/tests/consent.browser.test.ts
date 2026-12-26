import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Browser, Page } from "playwright-core";
import { launch, serve, type Site } from "./serve";

let site: Site, browser: Browser;
beforeAll(async () => { site = await serve(); browser = await launch(); });
afterAll(async () => { await browser.close(); site.close(); });

async function open(lang: "en" | "ar") {
  const c = await browser.newContext();
  const p = await c.newPage();
  const errors: string[] = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto(`${site.url}/consent.${lang}.html`);
  await p.waitForFunction(() => (window as never as
    { __cs?: unknown }).__cs);
  return { c, p, errors };
}
const cookie = (p: Page) => p.evaluate(() => document.cookie);
const ran = (p: Page) => p.evaluate(() => [
  (window as never as { __tag?: number }).__tag ?? 0,
  (window as never as { __ads?: number }).__ads ?? 0]);

describe("consent banner", () => {
  it("shows first, runs no tag, sets no choice", async () => {
    const { c, p, errors } = await open("en");
    await p.locator("#cc-main .cm").waitFor();
    expect(await ran(p)).toEqual([0, 0]);
    expect(await cookie(p)).not.toContain("mf_consent");
    const labels = await p.locator("#cc-main .cm .cm__btn")
      .allTextContents();
    expect(labels).toContain("Accept all");
    expect(labels).toContain("Reject all");
    expect(errors).toEqual([]);
    await c.close();
  });
  it("accept all runs both tags and stores one shared state", async () => {
    const { c, p } = await open("en");
    await p.getByRole("button", { name: "Accept all" }).first().click();
    await p.waitForFunction(() => document.cookie.includes("mf_consent"));
    expect(await ran(p)).toEqual([1, 1]);
    const dl = await p.evaluate(() => JSON.stringify(
      (window as never as { dataLayer: unknown[] }).dataLayer));
    expect(dl).toContain('"ad_storage":"granted"');
    await p.reload();
    await p.waitForFunction(() => (window as never as
      { __cs?: unknown }).__cs);
    expect(await ran(p)).toEqual([1, 1]);
    expect(await p.locator("#cc-main .cm--box").count()).toBe(0);
    await c.close();
  });
  it("reject all keeps tags off and denies consent mode", async () => {
    const { c, p } = await open("en");
    await p.getByRole("button", { name: "Reject all" }).first().click();
    await p.waitForFunction(() => document.cookie.includes("mf_consent"));
    expect(await ran(p)).toEqual([0, 0]);
    const raw = decodeURIComponent((await cookie(p)).split("mf_consent=")[1]!
      .split(";")[0]!);
    expect(JSON.parse(raw).categories.marketing).toBe(false);
    await c.close();
  });
  it("works by keyboard alone, panel choice and Escape", async () => {
    const { c, p } = await open("en");
    // the notice takes focus a moment after it shows: start from there
    await p.waitForFunction(() => document.activeElement?.closest(
      "#cc-main .cm") != null);
    await p.keyboard.press("Tab");
    const first = await p.evaluate(() => document.activeElement?.textContent);
    expect(first).toBeTruthy();
    await p.getByRole("button", { name: "Manage choices" }).focus();
    await p.keyboard.press("Enter");
    await p.locator("#cc-main .pm").waitFor();
    await p.waitForFunction(() => document.activeElement?.closest(
      "#cc-main .pm") != null);
    await p.locator('#cc-main .pm input[value="analytics"]').focus();
    await p.keyboard.press("Space");
    expect(await p.locator(
      '#cc-main .pm input[value="analytics"]').isChecked()).toBe(true);
    await p.getByRole("button", { name: "Save my choices" }).focus();
    await p.keyboard.press("Enter");
    await p.waitForFunction(() => document.cookie.includes("mf_consent"));
    expect(await ran(p)).toEqual([1, 0]);
    await p.getByRole("button", { name: "Cookie choices" }).first().focus();
    await p.keyboard.press("Enter");
    await p.locator("#cc-main .pm").waitFor();
    await p.keyboard.press("Escape");
    await p.waitForFunction(() =>
      !document.documentElement.classList.contains("show--preferences"));
    await c.close();
  });
  it("is right to left in Arabic and shows Arabic text", async () => {
    const { c, p, errors } = await open("ar");
    await p.locator("#cc-main .cm").waitFor();
    expect(await p.evaluate(() => document.documentElement.dir))
      .toBe("rtl");
    expect(await p.locator("#cc-main .cm").innerText())
      .toContain("قبول الكل");
    await p.getByRole("button", { name: "رفض الكل" }).first().click();
    await p.waitForFunction(() => document.cookie.includes("mf_consent"));
    expect(errors).toEqual([]);
    await c.close();
  });
});
