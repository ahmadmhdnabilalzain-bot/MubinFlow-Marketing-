// Arabic digits typed into a stepper, a choice that shows without :has,
// a tooltip that Escape dismisses, and a confirm that says it was one.
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { chromium, type Browser, type Page } from "playwright-core";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { MICRO_CSS } from "../src";

let browser: Browser;
let file: string;
beforeAll(async () => {
  const r = await build({ entryPoints: [fileURLToPath(new URL(
    "./fixtures/round2-page.tsx", import.meta.url))], bundle: true,
    write: false, format: "iife", jsx: "automatic",
    define: { "process.env.NODE_ENV": '"production"' } });
  file = join(mkdtempSync(join(tmpdir(), "mu-r2-")), "index.html");
  writeFileSync(file, `<!doctype html><meta charset="utf-8"><div id="app">`
    + `</div><script>${r.outputFiles[0]!.text
      .replace(/<\/script/g, "<\\/script")}</script>`);
  browser = await chromium.launch({
    executablePath: "/opt/pw-browsers/chromium", args: ["--no-sandbox"] });
}, 60_000);
afterAll(async () => { await browser?.close(); });

async function on(view: string, fn: (p: Page) => Promise<void>) {
  const page = await browser.newPage();
  page.setDefaultTimeout(5000);
  try {
    await page.goto(`file://${file}#${view}`);
    await page.locator("#app > *").first().waitFor({ state: "attached" });
    await fn(page);
  } finally { await page.close(); }
}

describe("round two controls", () => {
  it("takes Arabic-Indic digits in a stepper", async () => {
    await on("stepper", async (p) => {
      const box = p.getByRole("spinbutton");
      await box.fill("٧");
      expect(await box.getAttribute("aria-valuenow")).toBe("7");
    });
  });
  it("marks the chosen option without needing :has", async () => {
    expect(MICRO_CSS).toContain(".mu-opt[data-checked]{");
    await on("selector", async (p) => {
      await p.locator("input[value=b]").check();
      expect(await p.locator(".mu-opt[data-checked]").textContent())
        .toBe("B");
    });
  });
  it("dismisses a hovered tooltip with Escape", async () => {
    await on("tooltip", async (p) => {
      await p.locator(".mu-tip button").hover();
      const tip = p.locator("[role=tooltip]");
      await expect.poll(() => tip.getAttribute("data-open")).toBe("true");
      await p.keyboard.press("Escape");
      await expect.poll(() => tip.getAttribute("data-open")).toBe("false");
    });
  });
  it("tells a confirm apart from a cancel", async () => {
    await on("modal", async (p) => {
      await p.getByRole("button", { name: "Confirm" }).click();
      const log = await p.evaluate(() => (window as any).log as string[]);
      expect(log.slice(0, 2)).toEqual(["confirmed", "closed"]);
    });
  });
});
