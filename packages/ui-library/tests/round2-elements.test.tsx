// Arabic digits, a UAE number typed with its zero or country code,
// navigation that goes somewhere, a menu that closes behind the
// keyboard, and ids that stay their own.
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { chromium, type Browser, type Page } from "playwright-core";
import { renderToStaticMarkup } from "react-dom/server";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { ElSpark } from "../src/elements/charts/lines";
import { ElBars } from "../src/elements/feedback/meters";
import { ElTip } from "../src/elements/feedback/status";
import { chromiumPath } from "./harness";

let browser: Browser;
let file: string;
beforeAll(async () => {
  const r = await build({ entryPoints: [fileURLToPath(new URL(
    "./fixtures/elements-page.tsx", import.meta.url))], bundle: true,
    write: false, format: "iife", jsx: "automatic",
    define: { "process.env.NODE_ENV": '"production"' } });
  file = join(mkdtempSync(join(tmpdir(), "mf-el-")), "index.html");
  writeFileSync(file, `<!doctype html><meta charset="utf-8"><div id="app">`
    + `</div><script>${r.outputFiles[0]!.text
      .replace(/<\/script/g, "<\\/script")}</script>`);
  browser = await chromium.launch({ executablePath: chromiumPath(),
    args: ["--no-sandbox"] });
});
afterAll(async () => { await browser?.close(); });

async function on(view: string, fn: (p: Page) => Promise<void>) {
  const page = await browser.newPage();
  page.setDefaultTimeout(5000);
  try {
    await page.goto(`file://${file}#${view}`);
    await page.locator(".mf-root").waitFor({ state: "attached" });
    await fn(page);
  } finally { await page.close(); }
}

describe("phone and code fields", () => {
  it.each([["٠٥٠١٢٣٤٥٦٧", "50 123 4567"], ["0501234567", "50 123 4567"],
    ["+971 50 123 4567", "50 123 4567"],
    ["00971501234567", "50 123 4567"], ["971501234567", "50 123 4567"]])(
    "reads %s as the whole number", async (typed, shown) => {
      await on("phone", async (p) => {
        await p.locator("input").fill(typed);
        expect(await p.locator("input").inputValue()).toBe(shown);
      });
    });
  it("keeps every digit when typed one by one with the code", async () => {
    await on("phone", async (p) => {
      await p.locator("input").pressSequentially("+971501234567");
      expect(await p.locator("input").inputValue()).toBe("50 123 4567");
    });
  });
  it("takes Arabic-Indic digits in the code cells", async () => {
    await on("otp", async (p) => {
      await p.locator("input").first().fill("١");
      expect(await p.locator("input").first().inputValue()).toBe("1");
    });
  });
});

describe("keyboard", () => {
  it.each(["dock", "rail"])("%s links go to their section", async (id) => {
    await on(id, async (p) => {
      await p.getByRole("link", { name: "Two" }).press("Enter");
      expect(await p.evaluate(() => location.hash)).toBe("#two");
      expect(await p.getByRole("link", { name: "Two" })
        .getAttribute("aria-current")).toBeTruthy();
    });
  });
  it("closes the menu when focus leaves it", async () => {
    await on("menu", async (p) => {
      const menu = p.getByRole("button", { name: "Menu" });
      await menu.click();
      await p.getByRole("button", { name: "after" }).focus();
      expect(await menu.getAttribute("aria-expanded")).toBe("false");
    });
  });
});

describe("ids and figures", () => {
  const ids = (html: string) => [...html.matchAll(/ id="([^"]+)"/g)]
    .map((m) => m[1]);
  it("gives two of a kind their own ids", () => {
    const rows = [{ label: "a", value: 1, max: 2 }];
    const found = ids(renderToStaticMarkup(<div>
      <ElBars label="x" rows={rows} /><ElBars label="y" rows={rows} />
      <ElTip trigger="ab" tip="cd" /><ElTip trigger="ef" tip="gh" />
    </div>));
    expect(found).toHaveLength(4);
    expect(new Set(found).size).toBe(4);
  });
  it("shows no made-up percentage for a rise from nothing", () => {
    const html = renderToStaticMarkup(<ElSpark title="t" unit="u" move="up"
      data={[{ label: "a", value: 0 }, { label: "b", value: 5 }]} />);
    expect(html).not.toMatch(/Infinity|NaN|∞/);
    expect(html).not.toContain("% up");
  });
});
