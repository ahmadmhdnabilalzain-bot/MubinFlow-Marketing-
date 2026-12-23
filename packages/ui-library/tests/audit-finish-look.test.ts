// A focused field keeps a ring where the system repaints colours, and a
// gauge fills from the side an Arabic reader starts at.
import { chromium, type Browser } from "playwright-core";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { CSS_BASE } from "../src/css/base";
import { CSS_EL_CHARTS } from "../src/elements/charts";
import { CSS_EL_FEEDBACK } from "../src/elements/feedback";
import { CSS_EL_CONTROLS, CSS_EL_INPUTS } from "../src/elements/forms";
import { chromiumPath } from "./harness";

let browser: Browser;
beforeAll(async () => {
  browser = await chromium.launch({ executablePath: chromiumPath(),
    args: ["--no-sandbox"] });
});
afterAll(async () => { await browser?.close(); });

const CSS = CSS_BASE + CSS_EL_INPUTS + CSS_EL_CONTROLS + CSS_EL_FEEDBACK
  + CSS_EL_CHARTS;

async function styleOf(body: string, pick: string, prop: string,
  focus?: string): Promise<string> {
  const page = await browser.newPage({ forcedColors: "active" });
  try {
    page.setDefaultTimeout(5000);
    await page.setContent(`<style>${CSS}</style>${body}`);
    if (focus) {
      await page.keyboard.press("Tab");
      await page.locator(focus).focus();
    }
    return await page.locator(pick).evaluate((e, p) =>
      getComputedStyle(e).getPropertyValue(p), prop);
  } finally { await page.close(); }
}

describe("focus in forced colours", () => {
  it.each([
    ["a form field", `<input class="mf-input">`, "input", "input"],
    ["a text element", `<div class="mfe-box"><input class="mfe-input">`
      + `</div>`, ".mfe-box", "input"],
    ["a code cell", `<input class="mfe-otp-cell">`, "input", "input"],
    ["a slider", `<div class="mfe-range"><input type="range"></div>`,
      "input", "input"],
    ["the question box", `<div class="mfe-ask-box"><input></div>`,
      ".mfe-ask-box", "input"],
  ])("%s keeps an outline", async (_, body, pick, focus) => {
    expect(await styleOf(body, pick, "outline-style", focus)).toBe("solid");
  });
});

describe("the gauge", () => {
  const gauge = (dir: string) => `<div dir="${dir}"><div class="mfc-gauge">`
    + `<svg class="mfc-svg" viewBox="0 0 100 56"></svg></div></div>`;
  it("is mirrored right to left, and only then", async () => {
    expect(await styleOf(gauge("rtl"), "svg", "transform"))
      .toBe("matrix(-1, 0, 0, 1, 0, 0)");
    expect(await styleOf(gauge("ltr"), "svg", "transform")).toBe("none");
  });
});
