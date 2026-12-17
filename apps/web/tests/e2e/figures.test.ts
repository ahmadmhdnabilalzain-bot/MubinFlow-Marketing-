import { spawnSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { chromium, makeRun, signInAs, startApp, type Server } from "./kit";

const WEB = path.resolve(import.meta.dirname, "../..");
const SHOTS = process.env.FIGURES_SHOTS;
let app: Server;
let browser: Awaited<ReturnType<typeof chromium.launch>>;
beforeAll(async () => {
  const folder = makeRun();
  const r = spawnSync("npx", ["tsx", "scripts/add-figures.ts", folder],
    { cwd: WEB, encoding: "utf8" });
  if (r.status !== 0) throw new Error(r.stderr || r.stdout);
  app = await startApp(folder, 3125);
  browser = await chromium.launch();
}, 300_000);
afterAll(async () => { await browser?.close(); app?.stop(); });

async function as(person: string, width = 390, lang = "en") {
  const ctx = await browser.newContext({ viewport: { width,
    height: 900 } });
  await ctx.addCookies([{ name: "mf_locale", value: lang,
    url: app.url }]);
  const p = await ctx.newPage();
  await signInAs(p, app.url, person);
  return { p, ctx };
}
const main = (p: import("playwright").Page) => p.locator("main").innerText();
async function shot(p: import("playwright").Page, name: string) {
  if (!SHOTS) return;
  mkdirSync(SHOTS, { recursive: true });
  await p.screenshot({ path: path.join(SHOTS, `${name}.png`),
    fullPage: true });
}

describe("the client's figures", () => {
  it("shows each target against its path, from the records",
    async () => {
      const { p, ctx } = await as("owner");
      await p.goto(`${app.url}/client/figures`);
      await p.waitForSelector("[data-testid=target]");
      const t = p.locator("[data-testid=target]");
      expect(await t.count()).toBe(2);
      expect(await t.nth(0).getAttribute("data-standing")).not
        .toBe("not-read");
      const text = await main(p);
      expect(text).toContain("Reach");
      expect(text).toContain("Profile visits");
      expect(text).toContain("A target, not a promise");
      await ctx.close();
    }, 120_000);

  it("marks days not read, and never as zero", async () => {
    const { p, ctx } = await as("owner");
    await p.goto(`${app.url}/client/figures`);
    const text = await main(p);
    expect(text).toContain("3 days have no figure");
    expect(await p.locator("[data-testid=unread] li").count()).toBe(3);
    expect(text).toContain("Could not be read; we try again");
    expect(text).toContain("never counted as zero");
    await ctx.close();
  }, 120_000);

  it("shows each post, its judgement, and what was not given",
    async () => {
      const { p, ctx } = await as("owner");
      await p.goto(`${app.url}/client/figures`);
      expect(await p.locator("[data-testid=post]").count()).toBe(12);
      const text = await main(p);
      for (const j of ["Ahead of your usual", "As expected",
        "Behind your usual", "Too few posts to judge"]) {
        expect(text).toContain(j);
      }
      await ctx.close();
    }, 120_000);

  it("says what is learned and what the agency is doing", async () => {
    const { p, ctx } = await as("owner");
    await p.goto(`${app.url}/client/figures`);
    const text = await main(p);
    expect(text).toContain("Short videos reached more people");
    expect(text).toContain("Early sign");
    expect(await p.locator("[data-testid=alarm]").count()).toBe(3);
    expect(text).toContain("Your account manager answers by");
    expect(text).toContain("We moved the next reel to the evening.");
    await ctx.close();
  }, 120_000);

  it("never shows another client, a rival or a model", async () => {
    const { p, ctx } = await as("owner");
    for (const url of ["/client/figures", "/client/figures?span=90",
      "/client"]) {
      await p.goto(`${app.url}${url}`);
      const text = (await main(p)).toLowerCase();
      for (const bad of ["othermarker", "other-bakery", "rivalbakes",
        "claude", "sonnet", "opus", "gpt"]) {
        expect(text).not.toContain(bad);
      }
    }
    await p.goto(`${app.url}/client/figures`);
    const words = await main(p);
    expect(words).not.toContain("Do not copy");
    expect(words).not.toMatch(/@[a-z]/i);
    await p.goto(`${app.url}/operator/standing/other-bakery`);
    expect(p.url()).not.toContain("/operator");
    await ctx.close();
  }, 120_000);

  it("reads the last 90 days too", async () => {
    const { p, ctx } = await as("member");
    await p.goto(`${app.url}/client/figures?span=90`);
    await p.waitForSelector("[data-testid=target]");
    expect(await p.locator("a[href$='span=90'][aria-current=page]")
      .innerText())
      .toContain("90");
    await ctx.close();
  }, 120_000);

  it("reads in Arabic, right to left", async () => {
    const { p, ctx } = await as("owner", 390, "ar");
    await p.goto(`${app.url}/client/figures`);
    await p.waitForSelector("[data-testid=target]");
    expect(await p.locator("html").getAttribute("dir")).toBe("rtl");
    expect(await main(p)).toContain("أرقامي");
    await shot(p, "client-390-ar");
    await ctx.close();
  }, 120_000);

  it("takes its pictures", async () => {
    for (const [w, lang] of [[390, "en"], [1280, "en"], [1280, "ar"]] as
      const) {
      const { p, ctx } = await as("owner", w, lang);
      await p.goto(`${app.url}/client/figures`);
      await p.waitForSelector("[data-testid=target]");
      await p.waitForTimeout(800);
      await shot(p, `client-${w}-${lang}`);
      await ctx.close();
    }
  }, 180_000);
});

describe("the operator's standing", () => {
  it("lists every client, those behind first, with open alarms",
    async () => {
      const { p, ctx } = await as("operator");
      await p.goto(`${app.url}/operator/standing`);
      await p.waitForSelector("[data-testid=board] > li");
      const cards = p.locator("[data-testid=board] > li");
      expect(await cards.count()).toBe(2);
      const first = await cards.nth(0).locator("a")
        .getAttribute("data-standing");
      expect(first).toBe("behind");
      const text = await main(p);
      expect(text).toContain("Kestrel Bakery");
      expect(text).toContain("Open alarms: 1");
      await shot(p, "operator-390-en");
      await ctx.close();
    }, 120_000);

  it("shows one client with readings, sources and failures",
    async () => {
      const { p, ctx } = await as("operator", 1280);
      await p.goto(`${app.url}/operator/standing/demo-bakery`);
      await p.waitForSelector("[data-testid=sources]");
      const text = await main(p);
      expect(text).toContain("scripted connector");
      expect(text).toContain("unavailable: the platform did not answer");
      expect(text).toContain("Sent up to the operations manager");
      await shot(p, "operator-1280-en");
      await ctx.close();
    }, 120_000);

  it("sends a client's person back to their own side", async () => {
    const { p, ctx } = await as("owner");
    await p.goto(`${app.url}/operator/standing`);
    expect(p.url()).toContain("/client");
    await ctx.close();
  }, 120_000);
});
