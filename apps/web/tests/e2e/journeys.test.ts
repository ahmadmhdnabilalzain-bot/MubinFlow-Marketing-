// The journeys of the phase-6 application, in a phone-sized browser,
// on the scripted host: sign-in by e-mail link, linking an account,
// the questions, the priced plan, a returned piece's new version, and
// the client's own orders and invoices. English and Arabic. Pictures
// are kept when SHOTS names a folder.
import { spawnSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { orderService, testPrices } from "./order-kit";
import { answerAndReturn, signBack } from "./answer-kit";
import { chromium, mainText, makeRun, signInAs,
  startApp, type Server } from "./kit";

type Page = import("playwright").Page;
const WEB = path.resolve(import.meta.dirname, "../..");
const PORT = 3140;
const RETURNED = "00000000-0000-4000-8000-000000b00003";
const SHOTS = process.env.SHOTS;
let app: Server;
let folder: string;
let browser: Awaited<ReturnType<typeof chromium.launch>>;

const up = () => startApp(folder, PORT, { MARKETING_AUTH: "scripted",
  MARKETING_CONNECT: "scripted", MARKETING_SIGNUP: "scripted",
  MARKETING_SIGNUP_DEMO_TIERS: "1",
  MARKETING_PRICES_FILE: testPrices(folder),
  MARKETING_OPERATOR_EMAILS: "ops@example.test",
  APP_ORIGIN: `http://localhost:${PORT}` });

beforeAll(async () => {
<<<<<<< HEAD
  folder = makeRun();
  for (const s of ["add-pieces", "add-returned"]) {
||||||| merged common ancestors
  const folder = makeRun();
  for (const s of ["add-pieces", "add-returned"]) {
=======
  const folder = makeRun();
  for (const s of ["add-pieces", "add-returned", "add-paid-order"]) {
>>>>>>> origin/claude/w-fourth-join
    const r = spawnSync("npx", ["tsx", `scripts/${s}.ts`, folder],
      { cwd: WEB, encoding: "utf8" });
    if (r.status !== 0) throw new Error(r.stderr || r.stdout);
  }
  if (SHOTS) mkdirSync(SHOTS, { recursive: true });
  app = await up();
  browser = await chromium.launch();
}, 240_000);
afterAll(async () => { await browser?.close(); app?.stop(); });

async function phone() {
  const ctx = await browser.newContext({ viewport: { width: 390,
    height: 844 }, deviceScaleFactor: SHOTS ? 2 : 1 });
  return { ctx, p: await ctx.newPage() };
}
async function as(person: string) {
  const x = await phone();
  await signInAs(x.p, app.url, person);
  return x;
}
const main = mainText;
const shot = async (p: Page, name: string) => {
  if (SHOTS) await p.screenshot({ path: path.join(SHOTS, `${name}.png`),
    fullPage: true });
};
/** A page fits a phone: nothing sticks out sideways. */
const fits = (p: Page) => p.evaluate(() =>
  document.documentElement.scrollWidth <= window.innerWidth);
async function arabic(p: Page) {
  await p.click("form button[lang=ar]");
  await p.waitForSelector("html[dir=rtl]");
}

/** Signs a made-up business up through the scripted e-mail proof. */
async function signUp(p: Page, email: string, business: string) {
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
  return p.url().split("/checkout/")[1]!;
}

/** Orders a website, answers its whole list (5dp) and pays. */
async function payWebsite(p: Page, client: string, email: string) {
  await orderService(p, app.url, client, "website");
  app = await answerAndReturn(p, { folder, client, email, app, up });
  await p.click("form:has(input[name=order]) button");
  await p.waitForURL(/\/checkout\/hosted\//);
  await p.click("button[value=paid]");
}

describe("sign-in by e-mail link", () => {
  let client = "";
  it("a signed-up owner signs in by a code; a stranger gets none",
    async () => {
      const a = await phone();
      client = await signUp(a.p, "owner@example.test", "Rimal Cafe");
      await a.ctx.close();
      const { p, ctx } = await phone();
      await p.goto(`${app.url}/sign-in`);
      await p.fill("#email", "Owner@Example.test");
      await p.click("form:has(#email) button");
      await p.waitForSelector("[data-testid=code-sent]");
      await shot(p, "sign-in-sent-en");
      const note = p.locator("[data-testid=scripted-code]");
      expect(await note.innerText()).toContain("Scripted");
      expect(await p.locator("a[href*=callback]").count()).toBe(0);
      const code = (await note.innerText()).match(/\d{6}/)![0];
      await p.fill("#code", "000000" === code ? "111111" : "000000");
      await p.click("form:has(#code) button");
      await p.waitForSelector("p[role=alert]");
      await p.fill("#code", code);
      await p.click("form:has(#code) button");
      await p.waitForURL(/\/client$/);
      expect(await main(p)).toContain("Your work");
      expect(await fits(p)).toBe(true);
      await ctx.close();
      const s = await phone();
      await s.p.goto(`${app.url}/sign-in`);
      await s.p.fill("#email", "stranger@example.test");
      await s.p.click("form:has(#email) button");
      await s.p.waitForSelector("[data-testid=code-sent]");
      expect(await s.p.locator("[data-testid=scripted-code]").count())
        .toBe(0);
      await s.ctx.close();
    }, 240_000);

  it("our staff's address opens the team's queue; in Arabic",
    async () => {
      const { p, ctx } = await phone();
      await p.goto(`${app.url}/sign-in`);
      await arabic(p);
      await p.fill("#email", "ops@example.test");
      await p.click("form:has(#email) button");
      await p.waitForSelector("[data-testid=code-sent]");
      await shot(p, "sign-in-sent-ar");
      const code = (await p.locator("[data-testid=scripted-code]")
        .innerText()).match(/\d{6}/)![0];
      await p.fill("#code", code);
      await p.click("form:has(#code) button");
      await p.waitForURL(/\/team\/queue/);
      expect(await p.locator("h1").innerText()).toBe("قائمة الفريق");
      await ctx.close();
      expect(client).not.toBe("");
    }, 120_000);
});

describe("linking an account", () => {
  it("sends the client to sign in, and shows the link made",
    async () => {
      const { p, ctx } = await as("owner");
      await p.goto(`${app.url}/client/setup?step=platforms`);
      await p.check("input[name=platform][value=instagram]");
      await p.fill("input[name=url-instagram]",
        "https://www.instagram.com/kestrelbakery/");
      await p.click("button:has-text('Save this step')");
      await p.waitForSelector("main [role=status]");
      await shot(p, "platforms-en");
      await p.click("[data-testid=connect-instagram]");
      expect(await p.locator("[data-testid=consent]").innerText())
        .toContain("Instagram");
      await shot(p, "connect-consent-en");
      await p.click("[data-testid=agree]");
      await p.waitForURL(/step=platforms/);
      expect(await main(p)).toContain("Kept.");
      expect(await p.locator("[data-testid=connect-instagram]")
        .innerText()).toContain("Connected");
      await p.click("[data-testid=connect-instagram]");
      expect(await p.locator("[data-testid=linked]").innerText())
        .toContain("kestrelbakery");
      await shot(p, "connect-linked-en");
      await p.click("button:has-text('Disconnect')");
      await p.waitForSelector("main [role=status]");
      expect(await p.locator("[data-testid=connect-instagram]")
        .innerText()).not.toContain("linked");
      expect(await fits(p)).toBe(true);
      await ctx.close();
    }, 240_000);

  it("asks for the address first, and refuses a stale state",
    async () => {
      const { p, ctx } = await as("owner");
      await p.goto(`${app.url}/client/connect/facebook`);
      expect(await p.locator("[data-testid=need-address]").count())
        .toBe(1);
      const r = await ctx.request.get(`${app.url}/client/connect/`
        + "instagram/return?state=nope&code=abcd", { maxRedirects: 0 });
      expect(r.status()).toBe(303);
      expect(r.headers().location).toContain("e=invalid-input");
      await ctx.close();
    }, 120_000);
});

describe("the agency's working list is not the client's form", () => {
  // LEDGER 4br, 4le: what the client sets is on the set-up screen
  it("sends the old questions address to the set-up, in both languages",
    async () => {
      const { p, ctx } = await as("owner");
      await p.goto(`${app.url}/client/questions`);
      await p.waitForURL(/\/client\/setup/);
      expect(await p.locator("[data-testid=question]").count()).toBe(0);
      expect(await main(p)).toContain("Set-up");
      await shot(p, "setup-en");
      await arabic(p);
      expect(await main(p)).toContain("الإعداد");
      await shot(p, "setup-ar");
      expect(await fits(p)).toBe(true);
      await ctx.close();
    }, 240_000);

  it("refuses a card number in a set-up answer", async () => {
    const { p, ctx } = await as("owner");
    await p.goto(`${app.url}/client/setup?step=business`);
    await p.fill("input[name=sector]", "4111 1111 1111 1111");
    await p.click("button:has-text('Save this step')");
    await p.waitForSelector("main [role=alert]");
    expect(await p.locator("main [role=alert]").innerText())
      .toContain("We saw a card number");
    await ctx.close();
  }, 120_000);
});

describe("the plan and the tiers", () => {
  it("show priced lines in plain AED, with no VAT line", async () => {
    const { p, ctx } = await as("owner");
    await p.goto(`${app.url}/client/plan`);
    const tier = p.locator("[data-testid^=tier-]").first();
    expect(await tier.locator("[data-testid=priced-line]").count())
      .toBeGreaterThan(0);
    const text = await tier.innerText();
    expect(text).toMatch(/AED|د\.إ/);
    expect(text).not.toContain("VAT");
    expect(await tier.locator("[data-testid=vat]").count()).toBe(0);
    expect(text).toContain("Total");
    await shot(p, "plan-en");
    await p.goto(`${app.url}/client/waiting`);
    expect(await p.locator("[data-testid^=lines-]").count())
      .toBeGreaterThan(0);
    await shot(p, "waiting-tiers-en");
    await p.goto(`${app.url}/client/plan`);
    await arabic(p);
    expect(await main(p)).toContain("خطتك");
    expect(await p.locator("main").innerText()).not.toContain("ضريبة");
    await shot(p, "plan-ar");
    expect(await fits(p)).toBe(true);
    await ctx.close();
  }, 240_000);
});

describe("a returned piece", () => {
  it("shows its new version beside what the client asked for",
    async () => {
      const { p, ctx } = await as("owner");
      await p.goto(`${app.url}/client/piece/${RETURNED}`);
      expect(await p.locator("[data-testid=version]").innerText())
        .toContain("Version 2");
      expect(await p.locator("[data-testid=versions]").innerText())
        .toContain("New version");
      expect(await p.locator("[data-testid=your-comment]").innerText())
        .toContain("Show the blue cup, not the white one.");
      expect(await main(p)).toContain("blue cup is back");
      await shot(p, "returned-piece-en");
      await p.goto(`${app.url}/client/waiting`);
      expect(await p.locator("[data-testid=version]").count()).toBe(1);
      await p.goto(`${app.url}/client/piece/${RETURNED}`);
      await arabic(p);
      expect(await p.locator("[data-testid=version]").innerText())
        .toContain("النسخة");
      await shot(p, "returned-piece-ar");
      expect(await fits(p)).toBe(true);
      await ctx.close();
    }, 240_000);
});

describe("orders and invoices are the client's own", () => {
  it("shows a client its order and invoice and no one else's",
    async () => {
      const a = await phone();
      const ca = await signUp(a.p, "cafe@example.test", "Dune Cafe");
      await payWebsite(a.p, ca, "cafe@example.test");
      await a.p.waitForURL(/\/invoices\//);
      const b = await phone();
      const cb = await signUp(b.p, "florist@example.test", "Oud Florist");
      await orderService(b.p, app.url, cb, "logo-identity");
      app = await answerAndReturn(b.p, { folder, client: cb,
        email: "florist@example.test", app, up });
      // the first client's session ended with the app
      await signBack(a.p, app.url, "cafe@example.test");
      await a.p.goto(`${app.url}/client/orders`);
      expect(await a.p.locator("[data-testid=order]").count())
        .toBeGreaterThan(0);
      expect(await a.p.locator("[data-testid=invoice]").count()).toBe(1);
      expect(await main(a.p)).toContain("Paid");
      await shot(a.p, "orders-en");
      const pdf = await a.ctx.request.get(`${app.url}/invoices/${ca}/`
        + (await a.p.locator("[data-testid=invoice]").innerText())
          .split(" ")[0]!.trim());
      expect(pdf.status()).toBe(200);
      expect((await pdf.body()).subarray(0, 4).toString()).toBe("%PDF");
      await b.p.goto(`${app.url}/client/orders`);
      expect(await b.p.locator("[data-testid=invoice]").count()).toBe(0);
      expect(await b.p.locator("[data-testid=no-invoices]").count())
        .toBe(1);
      expect(await main(b.p)).toContain("Go to payment");
      // one client cannot read the other's pages
      const gone = await a.ctx.request.get(`${app.url}/invoices/${cb}`,
        { maxRedirects: 0 });
      expect([404, 307, 308]).toContain(gone.status());
      await a.p.goto(`${app.url}/checkout/${cb}`);
      expect(await a.p.locator("body").innerText())
        .not.toContain("Oud Florist");
      await a.p.goto(`${app.url}/client/orders`);
      await arabic(a.p);
      await shot(a.p, "orders-ar");
      expect(await fits(a.p)).toBe(true);
      await a.ctx.close();
      await b.ctx.close();
      // the demonstration client has none of them
      const d = await as("owner");
      await d.p.goto(`${app.url}/client/orders`);
      expect(await d.p.locator("[data-testid=no-orders]").count())
        .toBe(1);
      await d.ctx.close();
    }, 300_000);
});

describe("the unsubscribe link", () => {
  it("needs no sign-in; a look changes nothing; one touch answers",
    async () => {
      const { p, ctx } = await phone();
      await p.goto(`${app.url}/unsubscribe/cust-0001`);
      expect(await p.locator("main button").count()).toBe(1);
      await shot(p, "unsubscribe-en");
      await p.click("main button");
      await p.waitForSelector("[data-testid=said]");
      // the run-folder host keeps no people: it says so, plainly
      expect(await p.locator("[data-testid=said]").innerText())
        .toContain("cannot be done");
      await p.goto(`${app.url}/unsubscribe/cust-0001`);
      await p.click("form button[lang=ar]").catch(() => undefined);
      expect(await fits(p)).toBe(true);
      expect((await ctx.request.get(`${app.url}/unsubscribe/BAD ID`))
        .status()).toBe(404);
      await ctx.close();
    }, 180_000);
});
