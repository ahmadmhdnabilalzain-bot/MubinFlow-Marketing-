// The owner's dashboard in a real browser, on the scripted host: only
// the owner's address opens it (a client, the operator and a stranger
// meet a 404), the views and a report preview show, and a PDF and an
// XLSX are made. Pictures and the exported files are kept when SHOTS
// names a folder.
import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { chromium, makeRun, startApp, type Server } from "./kit";
import { pdfText, unzip } from "../owner-files";

type Page = import("playwright").Page;
const WEB = path.resolve(import.meta.dirname, "../..");
const PORT = 3171;
const SHOTS = process.env.SHOTS;
const OWNER = "boss@example.test", OPS = "ops@example.test";
let app: Server;
let browser: Awaited<ReturnType<typeof chromium.launch>>;

beforeAll(async () => {
  const folder = makeRun();
  for (const s of ["add-pieces", "add-returned"]) {
    const r = spawnSync("npx", ["tsx", `scripts/${s}.ts`, folder],
      { cwd: WEB, encoding: "utf8" });
    if (r.status !== 0) throw new Error(r.stderr || r.stdout);
  }
  if (SHOTS) mkdirSync(SHOTS, { recursive: true });
  app = await startApp(folder, PORT, { MARKETING_AUTH: "scripted",
    MARKETING_CONNECT: "scripted", MARKETING_SIGNUP: "scripted",
    MARKETING_SIGNUP_DEMO_TIERS: "1", MARKETING_HEALTH: "scripted-day",
    MARKETING_OPERATOR_EMAILS: OPS, MARKETING_OWNER_EMAILS: OWNER,
    MARKETING_OWNER_JOBS: path.join(folder, "owner-jobs.json"),
    APP_ORIGIN: `http://localhost:${PORT}` });
  browser = await chromium.launch();
  // the first look at a page compiles it: do it before the clock runs
  for (const u of ["sign-in", "sign-up", "owner", "owner/costs",
    "owner/reports", "owner/orders", "owner/clients"]) {
    await fetch(`${app.url}/${u}`).catch(() => null);
  }
}, 900_000);
afterAll(async () => { await browser?.close(); app?.stop(); });

async function context(w: number, h: number) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h },
    deviceScaleFactor: SHOTS ? 2 : 1 });
  ctx.setDefaultTimeout(90_000);
  return { ctx, p: await ctx.newPage() };
}

/** Signs in by the e-mail code the scripted provider holds. */
async function signIn(p: Page, email: string) {
  await p.goto(`${app.url}/sign-in`);
  await p.fill("#email", email);
  await p.click("form:has(#email) button");
  await p.waitForSelector("[data-testid=code-sent]");
  const note = await p.locator("[data-testid=scripted-code]").innerText();
  await p.fill("#code", /\d{6}/.exec(note)![0]);
  await p.click("form:has(#code) button");
  // signed in only once the page has moved on from the code form
  await p.waitForURL((u: URL) => !u.pathname.endsWith("/sign-in"));
  await p.waitForLoadState("networkidle");
}

async function signUp(p: Page, email: string, business: string) {
  // the language switch is a form with a button too: name the form
  await p.goto(`${app.url}/sign-up`);
  await p.fill("#email", email);
  await p.click("form:has(#email) button[type=submit]");
  const note = await p.locator("[data-testid=scripted-note]").innerText();
  await p.fill("#code", /\d{6}/.exec(note)![0]);
  await p.click("form:has(#code) button[type=submit]");
  await p.fill("#business", business);
  await p.fill("#mobile", "050 000 0001");
  await p.check("input[name=accept]");
  await p.click("form:has(#business) button[type=submit]");
  await p.waitForURL(/\/checkout\/[^/?]+$/);
}

const shot = async (p: Page, name: string) => {
  // the development server's own badge is not the product
  await p.evaluate(() => document.querySelectorAll("nextjs-portal")
    .forEach((n) => n.remove()));
  if (SHOTS) await p.screenshot({ path: path.join(SHOTS, `${name}.png`),
    fullPage: true });
};
const fits = (p: Page) => p.evaluate(() =>
  document.documentElement.scrollWidth <= window.innerWidth);

describe("who may open the owner's dashboard", () => {
  it("is a 404 to a stranger, a client and the operator", async () => {
    const stranger = await context(1280, 800);
    const r = await stranger.p.goto(`${app.url}/owner`);
    expect(r?.status()).toBe(404);
    const f = await stranger.ctx.request.get(
      `${app.url}/owner/reports/file?subject=costs&format=pdf`);
    expect(f.status()).toBe(404);
    await stranger.ctx.close();
    const up = await context(390, 844);
    await signUp(up.p, "client@example.test", "Rimal Cafe");
    await up.ctx.close();
    const c = await context(390, 844);
    await signIn(c.p, "client@example.test");
    for (const url of ["/owner", "/owner/costs", "/owner/reports"]) {
      expect((await c.p.goto(`${app.url}${url}`))?.status()).toBe(404);
    }
    expect((await c.ctx.request.get(`${app.url}/owner/reports/file?`
      + "subject=costs&format=xlsx")).status()).toBe(404);
    await c.ctx.close();
    const o = await context(1280, 800);
    await signIn(o.p, OPS);
    expect((await o.p.goto(`${app.url}/owner`))?.status()).toBe(404);
    await o.ctx.close();
  }, 900_000);
});

describe("the owner's views", () => {
  it("shows every view, on a desktop and a phone, English and Arabic",
    async () => {
      for (const [w, h, size] of [[1440, 900, "desktop"],
        [390, 844, "phone"]] as const) {
        const { ctx, p } = await context(w, h);
        await signIn(p, OWNER);
        for (const lang of ["en", "ar"] as const) {
          for (const [route, name, text] of [
            ["", "overview", lang === "en" ? "Overview" : "نظرة عامة"],
            ["/costs", "costs", lang === "en" ? "Costs" : "الكلف"],
            ["/reports?subject=costs", "report", lang === "en"
              ? "Reports" : "التقارير"]] as const) {
            const sep = route.includes("?") ? "&" : "?";
            const r = await p.goto(`${app.url}/owner${route}${sep}`
              + `lang=${lang}`);
            expect(r?.status(), `${route} ${lang} ${size}`).toBe(200);
            await p.waitForSelector("main h1");
            expect(await p.locator("main").innerText()).toContain(text);
            expect(await p.locator("html").getAttribute("dir"))
              .toBe(lang === "ar" ? "rtl" : "ltr");
            expect(await fits(p)).toBe(true);
            await shot(p, `${name}-${size}-${lang}`);
          }
        }
        for (const v of ["clients", "orders", "health", "costs", "support",
          "quality", "standing", "agents", "rules"]) {
          const r = await p.goto(`${app.url}/owner/${v}?lang=en`);
          expect(r?.status(), v).toBe(200);
          expect(await p.locator("main h1").count()).toBe(1);
          // no VAT wording on any screen (LEDGER 4ru)
          expect(await p.locator("body").innerText(), v)
            .not.toMatch(/\bVAT\b/i);
        }
        await ctx.close();
      }
    }, 300_000);

  it("makes a PDF and an XLSX, and queues a report without sending",
    async () => {
      const { ctx, p } = await context(1280, 800);
      await signIn(p, OWNER);
      await p.goto(`${app.url}/owner/reports?subject=costs&lang=ar`);
      for (const [fmt, lang] of [["pdf", "en"], ["xlsx", "en"],
        ["pdf", "ar"], ["csv", "en"]] as const) {
        const r = await ctx.request.get(`${app.url}/owner/reports/file?`
          + `subject=costs&lang=${lang}&format=${fmt}`);
        expect(r.status()).toBe(200);
        const body = await r.body();
        if (SHOTS) {
          const dir = path.join(SHOTS, "live-run");
          mkdirSync(dir, { recursive: true });
          writeFileSync(path.join(dir, `costs-${lang}.${fmt}`), body);
        }
        if (fmt === "pdf") {
          expect(body.subarray(0, 5).toString()).toBe("%PDF-");
          const t = pdfText(body);
          expect(t.paths).toBeGreaterThan(50);
          if (lang === "ar") {
            expect(t.texts.some((x) => /[\u0600-\u06FF]/.test(x)))
              .toBe(true);
          }
        }
        if (fmt === "xlsx") {
          expect(Object.keys(unzip(body))).toContain("xl/workbook.xml");
        }
      }
      await p.click("[data-testid=schedule] button");
      await p.waitForSelector("[data-testid=jobs]");
      expect(await p.locator("[data-testid=jobs] li").count()).toBe(1);
      await ctx.close();
    }, 240_000);
});
