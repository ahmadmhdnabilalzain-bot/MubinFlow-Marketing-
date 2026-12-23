// "Sent" is said only after the server said yes; a failure keeps the
// typed words and says what to do, in both languages.
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { chromium, type Browser, type Page } from "playwright-core";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { MARKETING_STRINGS } from "../src";
import { chromiumPath } from "./harness";

let browser: Browser;
let file: string;
beforeAll(async () => {
  const r = await build({ entryPoints: [fileURLToPath(new URL(
    "./fixtures/send-page.tsx", import.meta.url))], bundle: true,
    write: false, format: "iife", jsx: "automatic",
    define: { "process.env.NODE_ENV": '"production"' } });
  file = join(mkdtempSync(join(tmpdir(), "mf-send-")), "index.html");
  writeFileSync(file, `<!doctype html><meta charset="utf-8"><div id="app">`
    + `</div><script>${r.outputFiles[0]!.text
      .replace(/<\/script/g, "<\\/script")}</script>`);
  browser = await chromium.launch({ executablePath: chromiumPath(),
    args: ["--no-sandbox"] });
});
afterAll(async () => { await browser?.close(); });

async function on(query: string, fn: (p: Page) => Promise<void>,
  clock = false) {
  const page = await browser.newPage();
  page.setDefaultTimeout(5000);
  try {
    if (clock) await page.clock.install();
    await page.goto(`file://${file}?${query}`);
    await page.locator("button").first().waitFor();
    await fn(page);
  } finally { await page.close(); }
}
const answer = (p: Page, v: unknown) => p.evaluate((x) =>
  (window as any).asked.at(-1)(x), v);
const refuse = (p: Page) => p.evaluate(() =>
  (window as any).refuse.at(-1)());
const calls = (p: Page) => p.evaluate(() => (window as any).calls);
async function fill(p: Page) {
  for (const f of await p.locator(
    "input:not([type=radio]), textarea").all()) {
    await f.fill(await f.getAttribute("type") === "email" ? "a@b.co"
      : "Hello there");
  }
}
const press = (p: Page) => p.locator("button[type=submit]").click();
const said = (p: Page) => p.getByRole("status").textContent();
const soon = (p: Page, text: string) =>
  expect.poll(() => said(p), { timeout: 4000 }).toBe(text);
const typed = (p: Page) => p.locator("input[type=email]").inputValue();

describe.each(["en", "ar"] as const)("sending in %s", (lang) => {
  const t = MARKETING_STRINGS[lang];
  it.each(["contact", "news", "quote", "hero"])(
    "%s says sent only after a yes and keeps words on a no", async (id) => {
      await on(`lang=${lang}&only=${id}`, async (p) => {
        await fill(p); await press(p);
        expect(await said(p)).toBe("");
        await press(p);
        expect(await calls(p)).toBe(1);
        await refuse(p);
        await soon(p, t.sendFailed);
        expect(await typed(p)).toBe("a@b.co");
        await press(p); await answer(p, false);
        await soon(p, t.sendFailed);
        await press(p); await answer(p, { ok: false });
        await soon(p, t.sendFailed);
        await press(p); await answer(p, undefined);
        await soon(p, t.sendFailed);
        await press(p); await answer(p, { ok: true });
        await soon(p, t.sent);
      });
    });

  it("a form with nowhere to send says so and keeps words", async () => {
    await on(`lang=${lang}&only=contact&nohandler`, async (p) => {
      await fill(p); await press(p);
      await soon(p, t.sendFailed);
      expect(await typed(p)).toBe("a@b.co");
    });
  });

  it("the question box replies only after a yes", async () => {
    await on(`lang=${lang}&only=assistant`, async (p) => {
      await p.locator("input").fill("How long?"); await press(p);
      expect(await said(p)).toBe("");
      await refuse(p); await soon(p, t.sendFailed);
      expect(await p.locator("input").inputValue()).toBe("How long?");
      await press(p); await answer(p, true);
      await soon(p, "We will reply.");
    });
  });

  it("one question at a time, and its words stay while it goes",
    async () => {
      await on(`lang=${lang}&only=assistant`, async (p) => {
        const box = p.locator("input");
        await box.fill("How long?"); await press(p);
        expect(await box.getAttribute("readonly")).toBe("");
        const chip = p.locator(".mfe-ask-chips button");
        expect(await chip.isDisabled()).toBe(true);
        await chip.click({ force: true });
        await p.locator("form").evaluate((f) =>
          (f as HTMLFormElement).requestSubmit());
        expect(await calls(p)).toBe(1);
        expect(await box.inputValue()).toBe("How long?");
        await refuse(p); await soon(p, t.sendFailed);
        expect(await box.inputValue()).toBe("How long?");
        expect(await box.getAttribute("readonly")).toBeNull();
        await chip.click();
        expect(await box.inputValue()).toBe("one");
      });
    });

  it("review-send: a yes after the wait is still a yes", async () => {
    await on(`lang=${lang}&only=contact`, async (p) => {
      await fill(p); await press(p);
      await p.clock.runFor(31_000);
      await soon(p, t.sendFailed);
      await answer(p, true);
      await soon(p, t.sent);
    }, true);
  });

  it("the press button says done only after a yes", async () => {
    await on(`lang=${lang}&only=press`, async (p) => {
      const b = p.locator("button");
      await b.click();
      await p.waitForTimeout(1700);
      expect(await b.textContent()).toBe("Sending");
      await refuse(p); await soon(p, t.sendFailed);
      await b.click(); await answer(p, true);
      await soon(p, "Brief sent");
    });
  });
});
