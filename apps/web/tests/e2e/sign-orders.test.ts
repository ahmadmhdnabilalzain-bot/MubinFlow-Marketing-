// The owner's signing page in a browser (LEDGER 4te, 4tm): the brief of
// a made-up order shown to the signed-in owner; a stranger meets
// a 404; a wrong word is refused in words; the typed word signs.
// Screenshots:
// docs/screens/order-confirm.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { chromium, makeRun, startApp, type Server } from "./kit";
import { MADE_ID as ID, madeBrief } from "../made-brief";

type Page = import("playwright").Page;
const REPO = path.resolve(import.meta.dirname, "../../../..");
// a normal run writes to a temp folder; SIGN_SHOTS=1 files the pictures
const OUT = process.env["SIGN_SHOTS"] === "1"
  ? path.join(REPO, "docs/screens/order-confirm")
  : fs.mkdtempSync(path.join(os.tmpdir(), "sign-orders-"));
const OWNER = "boss@example.test";
const PORT = 3193;
let app: Server;
let browser: Awaited<ReturnType<typeof chromium.launch>>;

beforeAll(async () => {
  const folder = makeRun();
  const { root } = madeBrief(REPO, "soe-");
  // a second order that is a client's own
  const theirs = path.join(root, "their-order");
  fs.cpSync(path.join(root, ID), theirs, { recursive: true });
  const f = path.join(theirs, "order.json");
  const o = JSON.parse(fs.readFileSync(f, "utf8")) as object;
  fs.writeFileSync(f, JSON.stringify({ ...o, orderId: "their-order",
    client: "their-order", ownSite: false }));
  fs.mkdirSync(OUT, { recursive: true });
  app = await startApp(folder, PORT, { MARKETING_AUTH: "scripted",
    MARKETING_OWNER_EMAILS: OWNER, MF_JOBS_ROOT: root,
    MARKETING_REPO_ROOT: REPO, APP_ORIGIN: `http://localhost:${PORT}` });
  browser = await chromium.launch();
}, 300_000);
afterAll(async () => { await browser?.close(); app?.stop(); });

async function signIn(p: Page, email: string) {
  await p.goto(`${app.url}/sign-in`);
  await p.fill("#email", email);
  await p.click("form:has(#email) button");
  await p.waitForSelector("[data-testid=code-sent]");
  const note = await p.locator("[data-testid=scripted-code]").innerText();
  await p.fill("#code", /\d{6}/.exec(note)![0]);
  await Promise.all([
    p.waitForURL((u: URL) => !u.pathname.startsWith("/sign-in")),
    p.click("form:has(#code) button"),
  ]);
}

describe("the owner's page for signing", () => {
  it("a stranger meets a page that does not exist", async () => {
    const ctx = await browser.newContext();
    const p = await ctx.newPage();
    const r = await p.goto(`${app.url}/sign/orders/${ID}`);
    expect(r?.status()).toBe(404);
    await ctx.close();
  }, 120_000);
  it("a client's order is refused aloud and is not listed", async () => {
    const ctx = await browser.newContext({ viewport: { width: 390,
      height: 700 } });
    ctx.setDefaultTimeout(90_000);
    const p = await ctx.newPage();
    await signIn(p, OWNER);
    await p.goto(`${app.url}/sign/orders/their-order`);
    expect(await p.locator('[data-testid="not-yours"]').innerText())
      .toMatch(/only that client can sign it/);
    expect(await p.locator('[data-testid="word"]').count()).toBe(0);
    await p.screenshot({ path: `${OUT}/client-order-phone.png` });
    await p.goto(`${app.url}/sign/orders`);
    await p.waitForSelector(`a[href$="/sign/orders/${ID}"]`);
    expect(await p.locator('a[href$="their-order"]').count()).toBe(0);
    await ctx.close();
  }, 240_000);
  for (const [name, w, h] of [["phone", 390, 900],
    ["desktop", 1280, 900]] as const) {
    it(`shows the brief, refuses a wrong word, signs, ${name}`, async () => {
      const ctx = await browser.newContext({ viewport: { width: w,
        height: h } });
      ctx.setDefaultTimeout(90_000);
      const p = await ctx.newPage();
      await signIn(p, OWNER);
      await p.goto(`${app.url}/sign/orders/${ID}`);
      await p.waitForSelector('[data-testid="order-confirm"]',
        { timeout: 150_000 }).catch(async (e: unknown) => {
        await p.screenshot({ path: `${OUT}/failed-${name}.png` });
        throw new Error(`${e}\n${(await p.innerText("body")).slice(0, 400)}`);
      });
      expect(await p.innerText("body")).toContain("version 1");
      await p.screenshot({ path: `${OUT}/brief-${name}.png`,
        fullPage: true });
      await p.fill('[data-testid="word"]', "banana");
      await p.click('[data-testid="sign"]');
      await p.waitForURL(/[?]e=wrong-word/, { timeout: 120_000 });
      expect(await p.innerText("body")).toContain("Nothing was signed");
      await p.screenshot({ path: `${OUT}/wrong-word-${name}.png` });
      if (name === "desktop") {
        await p.fill('[data-testid="word"]', "Confirmed");
        await p.click('[data-testid="sign"]');
        await p.waitForURL(/[?]r=ok/, { timeout: 120_000 });
        expect(await p.innerText("body")).toContain("Nothing to confirm");
        await p.screenshot({ path: `${OUT}/signed-copy-${name}.png` });
      }
      await ctx.close();
    }, 300_000);
  }
});
