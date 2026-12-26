import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { answerAndReturn } from "./answer-kit";
import { chromium, pickTierForOrder, signInAs, startApp, type Server }
  from "./kit";
import { orderService, testPrices } from "./order-kit";

// frozen test prices (5ca: the real table holds none yet)
const PRICES = path.resolve(import.meta.dirname, "..", "..", "..", "..",
  "packages", "engine", "tests", "marketing", "frozen-prices.json");

let app: Server;
let folder: string;
let browser: Awaited<ReturnType<typeof chromium.launch>>;
beforeAll(async () => {
  folder = mkdtempSync(path.join(tmpdir(), "web-signup-"));
  app = await up();
  browser = await chromium.launch();
}, 240_000);
afterAll(async () => { await browser?.close(); app?.stop(); });

type Page = import("playwright").Page;

const up = () => startApp(folder, 3130, { MARKETING_AUTH: "scripted",
  MARKETING_SIGNUP: "scripted",
  MARKETING_SIGNUP_DEMO_TIERS: "1",
  MARKETING_PRICES_FILE: testPrices(folder) });

/** The client answers their order's list, then looks at it again. */
async function answer(p: Page, client: string, email: string,
  short = false) {
  app = await answerAndReturn(p, { folder, client, email, short, app, up });
  await p.waitForSelector("[data-testid=pay-step]");
}

/** Signs a made-up business up; lands on its own checkout page. */
async function signUp(p: Page, email: string, business: string) {
  await p.goto(`${app.url}/sign-up`);
  await p.fill("#email", email);
  await p.click("form:has(#email) button[type=submit]");
  const note = await p.locator("[data-testid=scripted-note]").innerText();
  const code = /\d{6}/.exec(note)![0];
  await p.fill("#code", code);
  await p.click("form:has(#code) button[type=submit]");
  await p.fill("#business", business);
  await p.fill("#mobile", "050 000 0001");
  await p.check("input[name=accept]");
  await p.click("form:has(#business) button[type=submit]");
  await p.waitForURL(/\/checkout\/[^/?]+$/);
  return p.url().split("/checkout/")[1]!;
}

/** Pays the order on the checkout page, its list answered. */
async function pay(p: Page, result: "paid" | "failed") {
  await p.click("form:has(input[name=order]) button");
  await p.waitForURL(/\/checkout\/hosted\//);
  await p.click(`button[value=${result}]`);
}

describe("sign-up, tier, payment, invoice", () => {
  it("opens work after a paid order; no VAT line; invoice PDF",
    async () => {
      const ctx = await browser.newContext({ viewport: { width: 390,
        height: 844 } });
      const p = await ctx.newPage();
      const client = await signUp(p, "owner@example.test", "Rimal Cafe");
      await orderService(p, app.url, client, "website");
      expect(await p.locator("[data-testid=vat]").count()).toBe(0);
      expect(await p.locator("[data-testid=order]").innerText())
        .not.toContain("VAT");
      expect(await p.locator("[data-testid=provider]").count())
        .toBe(0);
      expect(await p.locator("body").innerText()).not.toContain("Scripted");
      expect(await p.locator("[data-testid=gate]").innerText())
        .toContain("on hold");
      await answer(p, client, "owner@example.test");
      await pay(p, "paid");
      await p.waitForURL(/\/invoices\//);
      expect(await p.locator("main").innerText())
        .toContain("INV-operator-own-");
      await p.screenshot({ path: path.join(tmpdir(), "invoices.png") });
      const pdf = await ctx.request.get(`${app.url}/invoices/${client}/`
        + (await p.locator("main li span").first().innerText())
          .split(" ")[0]);
      expect(pdf.status()).toBe(200);
      expect(pdf.headers()["content-type"]).toBe("application/pdf");
      await ctx.close();
    }, 180_000);

  it("a failed payment holds work and says so", async () => {
    const ctx = await browser.newContext();
    const p = await ctx.newPage();
    const client = await signUp(p, "other@example.test", "Dune Studio");
    await orderService(p, app.url, client, "organic-social");
    await answer(p, client, "other@example.test");
    await pay(p, "failed");
    await p.waitForURL(/\/checkout\/[^/?]+$/);
    const body = await p.locator("main").innerText();
    expect(body).toContain("did not go through");
    expect(body).toContain("on hold");
    await ctx.close();
  }, 180_000);

  it("one answer missing: no payment, and the way to give it",
    async () => {
      const ctx = await browser.newContext();
      const p = await ctx.newPage();
      const client = await signUp(p, "third@example.test", "Sidr Bakery");
      await orderService(p, app.url, client, "website");
      await answer(p, client, "third@example.test", true);
      expect(await p.locator("form:has(input[name=order]) button")
        .count()).toBe(0);
      const step = await p.locator("[data-testid=pay-step]").innerText();
      expect(step).toContain("Waiting for your answers");
      expect(step).toMatch(/come back with: [^;.]+\./);
      const mend = p.locator("[data-testid=pay-mend]");
      expect(await mend.innerText()).toBe("Answer now");
      expect(await mend.getAttribute("href")).toContain("/client/chat");
      await ctx.close();
    }, 180_000);

  it("a client sees only its own pages, and no session sees none",
    async () => {
      const b = await browser.newContext();
      const pb = await b.newPage();
      const cb = await signUp(pb, "b@example.test", "Beta Foods");
      // two orders of one client: each ordered, answered and paid
      await orderService(pb, app.url, cb, "website");
      await orderService(pb, app.url, cb, "logo-identity", "31");
      await answer(pb, cb, "b@example.test");
      await pay(pb, "paid");
      await pb.waitForURL(/\/invoices\//);
      // the older one is paid from the client's own orders
      await pb.goto(`${app.url}/client/orders`);
      await pb.getByRole("link", { name: "Go to payment" }).click();
      await pb.waitForSelector("[data-testid=pay-step]");
      await pay(pb, "paid");
      await pb.waitForURL(/\/invoices\//);
      expect(await pb.locator("main li").count()).toBe(2);
      // signed up after the other has paid: the app restarts for that
      const a = await browser.newContext();
      const pa = await a.newPage();
      const ca = await signUp(pa, "a@example.test", "Alpha Foods");
      const inv = (await pb.locator("main li span").first().innerText())
        .split(" ")[0]!;
      for (const url of [`/checkout/${cb}`, `/invoices/${cb}`]) {
        const r = await a.request.get(`${app.url}${url}`);
        expect(r.status()).toBe(404);
      }
      expect((await a.request.get(`${app.url}/invoices/${cb}/${inv}`))
        .status()).toBe(404);
      expect((await pb.request.get(`${app.url}/invoices/${cb}/${inv}`))
        .status()).toBe(200);
      const none = await browser.newContext();
      const pn = await none.newPage();
      await pn.goto(`${app.url}/checkout/${ca}`);
      expect(pn.url()).toContain("/sign-in");
      expect((await none.request.get(
        `${app.url}/invoices/${cb}/${inv}`)).status()).toBe(401);
      await a.close(); await b.close(); await none.close();
    }, 240_000);

  it("refuses a forged call-back", async () => {
    const r = await fetch(`${app.url}/api/pay/callback`, { method: "POST",
      body: JSON.stringify({ id: "x", session: "s" }),
      headers: { "x-signature": "00" } });
    expect(r.status).toBe(400);
    expect((await r.json()).code).toBe("bad-signature");
  });
});


describe("study progress and the study fee", () => {
  it("with no fee, shows the study's progress at once", async () => {
    const ctx = await browser.newContext({ viewport: { width: 390,
      height: 844 } });
    const p = await ctx.newPage();
    await signUp(p, "np@example.test", "Nofee Cafe");
    expect(await p.locator("[data-testid=progress-count]").innerText())
      .toContain("0 of 9");
    expect(await p.locator("[data-testid=questions]").count()).toBe(1);
    expect(await p.locator("[data-testid=study-fee-card]").count())
      .toBe(0);
    await p.screenshot({ path: path.join(tmpdir(), "progress.png"),
      fullPage: true });
    await ctx.close();
  }, 120_000);

});

// last: it stops the priced app, since one folder runs one dev server
describe("with no price set", () => {
  it("shows no order button and says why", async () => {
    app.stop();
    const folder = mkdtempSync(path.join(tmpdir(), "web-unpriced-"));
    const table = JSON.parse(readFileSync(PRICES, "utf8"));
    for (const i of table.items) i.price = 0;
    const none = path.join(folder, "prices.json");
    writeFileSync(none, JSON.stringify(table));
    app = await startApp(folder, 3131, { MARKETING_SIGNUP: "scripted",
      MARKETING_SIGNUP_DEMO_TIERS: "1", MARKETING_PRICES_FILE: none });
    const ctx = await browser.newContext();
    const p = await ctx.newPage();
    await signUp(p, "unpriced@example.test", "Rimal Cafe");
    await pickTierForOrder(p, "standard");
    await p.waitForSelector("[data-testid=order]");
    expect(await p.locator("form:has(input[name=order]) button").count())
      .toBe(0);
    expect(await p.locator("[data-testid=price-later]").count())
      .toBeGreaterThan(0);
    await ctx.close();
  }, 240_000);
});
