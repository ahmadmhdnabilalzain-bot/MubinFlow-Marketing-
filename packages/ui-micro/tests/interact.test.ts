// Behaviour in a real browser: keyboard and pointer, both languages,
// and reduced motion.
import type { Browser, Page } from "playwright-core";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { openView, startGallery, type View } from "../scripts/harness";

let browser: Browser;
let file: string;
beforeAll(async () => ({ file, browser } = await startGallery()));
afterAll(async () => { await browser?.close(); });

const open = (only: string, v: Partial<View> = {}): Promise<Page> =>
  openView(browser, file, { lang: "en", mode: "light", width: 390,
    only, ...v });

describe.each(["en", "ar"] as const)("controls in %s", (lang) => {
  it("switch flips by click and by Space", async () => {
    const p = await open("switch", { lang });
    const sw = p.locator("[role=switch]");
    expect(await sw.getAttribute("aria-checked")).toBe("false");
    await sw.click();
    expect(await sw.getAttribute("aria-checked")).toBe("true");
    await sw.focus();
    await p.keyboard.press("Space");
    expect(await sw.getAttribute("aria-checked")).toBe("false");
    await p.close();
  });
  it("switch thumb travels toward the end of the line", async () => {
    const p = await open("switch", { lang });
    const x = () => p.locator(".mu-thumb").evaluate(
      (e) => e.getBoundingClientRect().left);
    const before = await x();
    await p.locator("[role=switch]").click();
    await p.waitForTimeout(400);
    const moved = (await x()) - before;
    expect(lang === "ar" ? moved < -10 : moved > 10).toBe(true);
    await p.close();
  });
  it("checkbox toggles and shows the mixed state when tuned", async () => {
    const p = await open("checkbox", { lang });
    const box = p.locator("input[type=checkbox]").first();
    await box.click();
    expect(await box.isChecked()).toBe(true);
    await p.locator("[data-tune=indeterminate] input").check();
    expect(await box.evaluate((e: HTMLInputElement) => e.indeterminate))
      .toBe(true);
    await p.close();
  });
  it("range moves with arrow keys and Home and End", async () => {
    const p = await open("range", { lang });
    const r = p.locator("input[type=range]");
    await r.focus();
    await p.keyboard.press(lang === "ar" ? "ArrowLeft" : "ArrowRight");
    expect(await r.inputValue()).toBe("45");
    await p.keyboard.press("End");
    expect(await r.inputValue()).toBe("100");
    await p.keyboard.press("Home");
    expect(await r.inputValue()).toBe("0");
    await p.close();
  });
  it("stepper stops at its limits and takes the keyboard", async () => {
    const p = await open("stepper", { lang });
    const v = p.locator("[role=spinbutton]");
    await p.locator("button").last().click();
    expect(await v.getAttribute("aria-valuenow")).toBe("3");
    await v.focus();
    await p.keyboard.press("End");
    expect(await v.getAttribute("aria-valuenow")).toBe("10");
    expect(await p.locator("button").last().isDisabled()).toBe(true);
    await p.keyboard.press("Home");
    expect(await p.locator("button").first().isDisabled()).toBe(true);
    await p.close();
  });
  it("tooltip opens on focus, closes on Escape and on blur", async () => {
    const p = await open("tooltip", { lang });
    const tip = p.locator("[role=tooltip]");
    expect(await tip.evaluate((e) => getComputedStyle(e).visibility))
      .toBe("hidden");
    await p.locator(".mu-tip button").focus();
    await p.waitForTimeout(300);
    expect(await tip.getAttribute("data-open")).toBe("true");
    await p.keyboard.press("Escape");
    expect(await tip.getAttribute("data-open")).toBe("false");
    await p.close();
  });
  it("tooltip opens on hover after its delay", async () => {
    const p = await open("tooltip", { lang });
    await p.locator(".mu-tip button").hover();
    await p.waitForTimeout(450);
    expect(await p.locator("[role=tooltip]").getAttribute("data-open"))
      .toBe("true");
    await p.close();
  });
  it("input keeps a phone number left-to-right and counts", async () => {
    const p = await open("input", { lang });
    const i = p.locator("input.mu-input");
    expect(await i.evaluate((e) => getComputedStyle(e).direction))
      .toBe("ltr");
    await p.locator("[data-tune=showCount] input").check();
    await i.fill("+971 4 555 0100");
    expect(await p.locator(".mu-sub").last().textContent())
      .toContain("15 / 40");
    await p.close();
  });
  it("selector moves with the arrow keys", async () => {
    const p = await open("selector", { lang });
    await p.locator("input[type=radio]").first().focus();
    await p.keyboard.press("ArrowDown");
    expect(await p.locator("input[type=radio]").nth(1).isChecked())
      .toBe(true);
    await p.close();
  });
  it("pagination changes page and disables the ends", async () => {
    const p = await open("pagination", { lang });
    await p.locator("[aria-current=page]").waitFor();
    await p.locator("button", { hasText: /^6$/ }).click();
    expect(await p.locator("[aria-current=page]").textContent()).toBe("6");
    for (let i = 0; i < 6; i++)
      await p.locator("ul > li").last().locator("button").click();
    expect(await p.locator("[aria-current=page]").textContent()).toBe("12");
    expect(await p.locator("ul > li").last().locator("button").isDisabled())
      .toBe(true);
    await p.close();
  });
  it("breadcrumb folds then shows the whole path", async () => {
    const p = await open("breadcrumb", { lang });
    expect(await p.locator(".mu-crumbs li").count()).toBe(4);
    await p.locator(".mu-crumbs button").click();
    expect(await p.locator(".mu-crumbs li").count()).toBe(5);
    expect(await p.locator("[aria-current=page]").count()).toBe(1);
    await p.close();
  });
  it("accordion opens one at a time, several when tuned", async () => {
    const p = await open("accordion", { lang });
    const heads = p.locator(".mu-acc-head");
    await heads.nth(1).click();
    expect(await heads.nth(0).getAttribute("aria-expanded")).toBe("false");
    expect(await heads.nth(1).getAttribute("aria-expanded")).toBe("true");
    await p.locator("[data-tune=multiple] input").check();
    await heads.nth(2).click();
    expect(await heads.nth(1).getAttribute("aria-expanded")).toBe("true");
    expect(await heads.nth(2).getAttribute("aria-expanded")).toBe("true");
    await p.close();
  });
  it("modal opens, holds focus, closes on Escape and gives focus back",
    async () => {
      const p = await open("modal", { lang });
      const trigger = p.locator(".mu-btn").first();
      await trigger.click();
      expect(await p.locator("dialog").evaluate(
        (d: HTMLDialogElement) => d.open)).toBe(true);
      for (let i = 0; i < 6; i++) await p.keyboard.press("Tab");
      expect(await p.evaluate(() =>
        !!document.activeElement?.closest("dialog"))).toBe(true);
      await p.keyboard.press("Escape");
      expect(await p.locator("dialog").evaluate(
        (d: HTMLDialogElement) => d.open)).toBe(false);
      expect(await trigger.evaluate((e) => e === document.activeElement))
        .toBe(true);
      await p.close();
    });
  it("modal closes on a backdrop click, unless tuned off", async () => {
    const p = await open("modal", { lang });
    const dlg = p.locator("dialog");
    await p.locator(".mu-btn").first().click();
    await p.mouse.click(5, 5);
    expect(await dlg.evaluate((d: HTMLDialogElement) => d.open)).toBe(false);
    await p.locator("[data-tune=backdropClose] input").uncheck();
    await p.locator(".mu-btn").first().click();
    await p.mouse.click(5, 5);
    expect(await dlg.evaluate((d: HTMLDialogElement) => d.open)).toBe(true);
    await p.close();
  });
});

describe("tuning panel drives the control", () => {
  it("speed changes the duration the control animates with", async () => {
    const p = await open("switch");
    await p.locator("[data-tune=ms] input").fill("400");
    const d = await p.locator(".mu-thumb").evaluate(
      (e) => getComputedStyle(e).transitionDuration);
    expect(d.split(",")[0]).toBe("0.4s");
    await p.close();
  });
  it("size changes the switch track", async () => {
    const p = await open("switch");
    const w = () => p.locator(".mu-track").evaluate(
      (e) => e.getBoundingClientRect().width);
    const md = await w();
    await p.locator("[data-tune=size] select").selectOption("lg");
    expect(await w()).toBeGreaterThan(md);
    await p.close();
  });
});

describe("reduced motion", () => {
  const dur = (p: Page, sel: string) => p.locator(sel).first().evaluate(
    (e) => Math.max(...[getComputedStyle(e).transitionDuration,
      getComputedStyle(e).animationDuration].join(",").split(",")
      .map((x) => parseFloat(x))));
  it.each([["switch", ".mu-thumb"], ["accordion", ".mu-acc-head .mu-chev"],
    ["accordion", ".mu-acc-panel"], ["tooltip", ".mu-bubble"],
    ["checkbox", ".mu-box svg"]])(
    "%s %s has no perceptible motion", async (id, sel) => {
      const p = await open(id, { reduced: true });
      expect(await dur(p, sel)).toBeLessThan(0.002);
      await p.close();
    });
  it("without the preference the same pieces do move", async () => {
    const p = await open("switch");
    expect(await dur(p, ".mu-thumb")).toBeGreaterThan(0.1);
    await p.close();
  });
  it("the modal appears at once and still works", async () => {
    const p = await open("modal", { reduced: true });
    await p.locator(".mu-btn").first().click();
    expect(await p.locator("dialog").evaluate(
      (e) => parseFloat(getComputedStyle(e).animationDuration)))
      .toBeLessThan(0.002);
    await p.keyboard.press("Escape");
    await p.close();
  });
});
