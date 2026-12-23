// Keyboard and screen-reader behaviour, in English and Arabic.
import type { Browser, Page } from "playwright-core";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { MARKETING_STRINGS, SAMPLE_AR, SAMPLE_EN } from "../src";
import { openView, startGallery } from "./harness";

let browser: Browser;
let file: string;
beforeAll(async () => { ({ file, browser } = await startGallery()); });
afterAll(async () => { await browser?.close(); });

type Lang = "en" | "ar";
async function on(id: string, lang: Lang, fn: (p: Page) => Promise<void>,
  width = 1440) {
  const page = await openView(browser, file,
    { lang, mode: "light", width, only: id });
  try { await fn(page); } finally { await page.close(); }
}
const S = (l: Lang) => l === "ar" ? SAMPLE_AR : SAMPLE_EN;
const T = (l: Lang) => MARKETING_STRINGS[l];

describe.each(["en", "ar"] as const)("keyboard in %s", (lang) => {
  it("tabs: arrows follow the reading direction, Home and End jump",
    async () => {
      await on("tabs", lang, async (p) => {
        const tabs = p.getByRole("tab");
        await tabs.first().focus();
        await p.keyboard.press(lang === "ar" ? "ArrowLeft" : "ArrowRight");
        expect(await tabs.nth(1).getAttribute("aria-selected")).toBe("true");
        await p.keyboard.press("End");
        expect(await tabs.nth(2).getAttribute("aria-selected")).toBe("true");
        await p.keyboard.press("Home");
        expect(await tabs.nth(0).getAttribute("aria-selected")).toBe("true");
        expect(await p.getByRole("tabpanel").count()).toBe(1);
        expect(await tabs.nth(1).getAttribute("tabindex")).toBe("-1");
      });
    });

  it("faq: buttons toggle, arrows move focus", async () => {
    await on("faq", lang, async (p) => {
      const b = p.getByRole("button", { name: S(lang).faq[1]!.question });
      expect(await b.getAttribute("aria-expanded")).toBe("false");
      await b.click();
      expect(await b.getAttribute("aria-expanded")).toBe("true");
      await b.press("ArrowDown");
      const next = await p.evaluate(() => document.activeElement?.textContent);
      expect(next).toContain(S(lang).faq[2]!.question);
      await p.keyboard.press("End");
      const last = await p.evaluate(() => document.activeElement?.textContent);
      expect(last).toContain(S(lang).faq[4]!.question);
    });
  });

  it("accordion: single mode keeps one answer open", async () => {
    await on("accordion", lang, async (p) => {
      const [a, b] = [S(lang).faq[0]!.question, S(lang).faq[1]!.question];
      await p.getByRole("button", { name: b }).click();
      expect(await p.getByRole("button", { name: a })
        .getAttribute("aria-expanded")).toBe("false");
      expect(await p.getByRole("button", { name: b })
        .getAttribute("aria-expanded")).toBe("true");
    });
  });

  it("navbar: menu opens, Escape closes and returns focus", async () => {
    await on("navbar", lang, async (p) => {
      const btn = p.locator(".mf-navbar-toggle");
      const link = p.locator(".mf-nav-list a").first();
      expect(await link.isVisible()).toBe(false);
      await btn.click();
      expect(await btn.getAttribute("aria-expanded")).toBe("true");
      expect(await link.isVisible()).toBe(true);
      await p.keyboard.press("Escape");
      expect(await btn.getAttribute("aria-expanded")).toBe("false");
      expect(await p.evaluate(() => document.activeElement?.className))
        .toContain("mf-navbar-toggle");
    }, 390);
  });

  it("navbar: the skip link is first in tab order", async () => {
    await on("navbar", lang, async (p) => {
      await p.keyboard.press("Tab");
      expect(await p.evaluate(() => document.activeElement?.className))
        .toBe("mf-skip");
    });
  });

  it("modal: focus goes in, Escape closes, focus returns", async () => {
    await on("modal", lang, async (p) => {
      const open = p.getByRole("button", { name: S(lang).ui.modalOpen });
      await open.click();
      expect(await p.locator("dialog[open]").count()).toBe(1);
      expect(await p.evaluate(() =>
        document.documentElement.style.overflow)).toBe("hidden");
      expect(await p.evaluate(() => !!document.activeElement
        ?.closest("dialog"))).toBe(true);
      await p.keyboard.press("Escape");
      expect(await p.locator("dialog[open]").count()).toBe(0);
      await expect.poll(() => p.evaluate(() =>
        document.documentElement.style.overflow)).toBe("");
      expect(await p.evaluate(() => document.activeElement?.textContent))
        .toBe(S(lang).ui.modalOpen);
    });
  });

  it("gallery: a thumbnail opens a dialog; Close shuts it", async () => {
    await on("gallery-grid", lang, async (p) => {
      await p.locator(".mf-gallery button").first().click();
      expect(await p.locator("dialog[open] figure").count()).toBe(1);
      await p.locator("dialog[open]").getByRole("button",
        { name: T(lang).close }).click();
      expect(await p.locator("dialog[open]").count()).toBe(0);
    });
  });

  it("carousel: Next and Previous move one slide", async () => {
    await on("testimonial-carousel", lang, async (p) => {
      const shown = () => p.locator(
        '[aria-roledescription="slide"]:not([hidden])')
        .getAttribute("aria-label");
      expect(await shown()).toContain("1");
      await p.getByRole("button", { name: T(lang).next }).click();
      expect(await shown()).toContain("2");
      await p.getByRole("button", { name: T(lang).previous }).click();
      await p.getByRole("button", { name: T(lang).previous }).click();
      expect(await shown()).toContain("3");
    });
  });

  it("pricing: each price states its period in days", async () => {
    await on("pricing-tiers", lang, async (p) => {
      const first = p.locator(".mf-price").first();
      expect(await first.textContent()).toContain("1,500");
      expect(await first.textContent()).toContain(T(lang).forDays(30));
      expect(await p.getByRole("button", { pressed: true }).count())
        .toBe(0);
      expect(await p.locator(".mf-plan").first()
        .getAttribute("aria-labelledby")).toBeTruthy();
    });
  });

  it("builder: ticking an extra raises the total", async () => {
    await on("package-builder", lang, async (p) => {
      const out = p.locator("output");
      expect(await out.textContent()).toContain("2,500");
      await p.getByRole("checkbox").first().check();
      expect(await out.textContent()).toContain("3,100");
    });
  });

  it("marquee: the button stops the drift", async () => {
    await on("logo-marquee", lang, async (p) => {
      const running = () => p.evaluate(() => document.getAnimations()
        .filter((a) => a.playState === "running").length);
      expect(await running()).toBeGreaterThan(0);
      await p.getByRole("button", { name: T(lang).pause }).click();
      expect(await running()).toBe(0);
    });
  });

  it("announcement: Dismiss removes the bar", async () => {
    await on("announcement-bar", lang, async (p) => {
      await p.getByRole("button", { name: T(lang).dismiss }).click();
      expect(await p.locator(".mf-announce").count()).toBe(0);
    });
  });

  it("cookie notice: a choice removes it", async () => {
    await on("cookie-notice", lang, async (p) => {
      await p.getByRole("button", { name: T(lang).accept }).click();
      expect(await p.locator(".mf-cookie").count()).toBe(0);
    });
  });

  it("cookie notice: takes focus, lets it go, gives it back", async () => {
    await on("cookie-notice", lang, async (p) => {
      const at = () => p.evaluate(() => document.activeElement?.id
        || document.activeElement?.className || "");
      await p.waitForFunction(() =>
        document.activeElement?.classList.contains("mf-cookie"));
      await p.evaluate(() => {
        const b = document.createElement("button");
        b.id = "page"; b.textContent = "page";
        document.body.prepend(b); b.focus();
      });
      await p.getByRole("button", { name: T(lang).accept }).focus();
      await p.keyboard.press("Enter");
      expect(await at()).toBe("page");
    });
  });

  it("before and after: the slider answers the arrow keys", async () => {
    await on("before-after", lang, async (p) => {
      const r = p.getByRole("slider");
      await r.focus();
      await p.keyboard.press("Home");
      expect(await r.inputValue()).toBe("0");
      await p.keyboard.press("End");
      expect(await r.inputValue()).toBe("100");
    });
  });

  it("contact form: empty will not send, filled says thanks", async () => {
    await on("contact-form", lang, async (p) => {
      const L = S(lang).forms.contact;
      await p.getByRole("button", { name: L.submit }).click();
      expect(await p.getByRole("status").textContent()).toBe("");
      await p.getByLabel(L.labels.name).fill("Test");
      await p.getByLabel(L.labels.email).fill("a@b.co");
      await p.getByLabel(L.labels.message).fill("Hello");
      await p.getByRole("button", { name: L.submit }).click();
      expect(await p.getByRole("status").textContent()).toBe(T(lang).sent);
    });
  });

  it("stats: the final numbers are in the text for readers", async () => {
    await on("stats-counter", lang, async (p) => {
      await p.waitForTimeout(1500);
      const t = await p.locator(".mf-stats").textContent();
      expect(t).toContain("120");
      expect(t).toContain("96");
    });
  });
});

describe("focus ring", () => {
  it("shows a 3px ring on a keyboard-focused button", async () => {
    await on("hero-centred", "en", async (p) => {
      await p.keyboard.press("Tab");
      const o = await p.evaluate(() => {
        const s = getComputedStyle(document.activeElement!);
        return [s.outlineStyle, s.outlineWidth];
      });
      expect(o).toEqual(["solid", "3px"]);
    });
  });
  it("uses the accent colour in dark mode", async () => {
    const page = await openView(browser, file, { lang: "en", mode: "dark",
      width: 1440, only: "hero-centred" });
    await page.keyboard.press("Tab");
    const c = await page.evaluate(() => getComputedStyle(
      document.activeElement!).outlineColor);
    await page.close();
    expect(c).not.toBe("");
    expect(c).toContain("0.854");
  });
});
