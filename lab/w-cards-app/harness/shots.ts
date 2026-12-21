// The client's pick page in a browser: signs in by e-mail code, shoots
// the page at 1440 and 390 px in English and Arabic, and (with `--pick`)
// picks the second card through the page's own form.
//   npx tsx lab/w-cards-app/harness/shots.ts <name> [--pick]
import { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright") as typeof import("playwright");
const APP = process.env["APP"] ?? "http://localhost:3141";
const OUT = path.resolve(import.meta.dirname, "..", "shots");
const EMAIL = "noor@demo-software.example";
const JOB = "C-0001-J001";
type Page = import("playwright").Page;

async function signIn(p: Page) {
  await p.goto(`${APP}/sign-in`);
  await p.fill("input[name=email]", EMAIL);
  await p.click("form:has(input[name=email]) button");
  const note = p.getByTestId("scripted-code");
  await note.waitFor({ timeout: 90_000 });
  const code = /\d{6,8}/.exec(await note.innerText())![0];
  await p.fill("input[name=code]", code);
  await p.click("[data-testid=code-sent] button");
  await p.waitForURL((u) => !u.pathname.startsWith("/sign-in"),
    { timeout: 90_000 });
}

async function open(p: Page, lang: string) {
  await p.goto(`${APP}/client/job/${JOB}/concepts?lang=${lang}`,
    { timeout: 120_000 });
  await p.waitForSelector("[data-testid=concepts-form], "
    + "[data-testid=concepts-picked]", { timeout: 120_000 });
  // the dev server's own badge is no part of the app
  await p.evaluate(() =>
    document.querySelectorAll("nextjs-portal").forEach((e) => e.remove()));
  // every picture loaded before the shot, lazy ones included
  await p.evaluate(async () => {
    for (const i of document.querySelectorAll("img")) {
      i.loading = "eager";
      await i.decode().catch(() => undefined);
    }
  });
}

/** What no client page may carry: ids, faults, scores, costs. */
const LEAKS = /card-[a-z]-\d|costUsd|\bscore|fault|\$\d|USD/i;

async function main() {
  const [name = "pick", flag] = process.argv.slice(2);
  const browser = await chromium.launch({ args: ["--no-sandbox"] });
  const ctx = await browser.newContext({ deviceScaleFactor: 2 });
  const p = await ctx.newPage();
  await signIn(p);
  for (const lang of ["en", "ar"]) {
    for (const [size, width, height] of [["desktop", 1440, 900],
      ["phone", 390, 844]] as const) {
      await p.setViewportSize({ width, height });
      await open(p, lang);
      const text = await p.locator("main").innerText();
      const dir = await p.evaluate(() => document.documentElement.dir);
      const wide = await p.evaluate(() =>
        document.documentElement.scrollWidth > window.innerWidth);
      console.log(`${name} ${lang} ${size}: dir=${dir} leak=${
        LEAKS.exec(text)?.[0] ?? "none"} overflow=${wide}`);
      await p.screenshot({ path: path.join(OUT,
        `${name}-${lang}-${size}.png`), fullPage: true });
    }
  }
  if (flag === "--pick") {
    await p.setViewportSize({ width: 1440, height: 900 });
    await open(p, "en");
    await p.locator("input[name=concept]").nth(1).check();
    await p.fill("#comments", "The second one, please.");
    await p.getByTestId("pick").dblclick();
    await p.waitForSelector("[data-testid=concepts-picked]",
      { timeout: 90_000 });
    console.log("picked through the page");
  }
  await browser.close();
}
main().then(() => process.exit(0), (e) => { console.error(e);
  process.exit(1); });
