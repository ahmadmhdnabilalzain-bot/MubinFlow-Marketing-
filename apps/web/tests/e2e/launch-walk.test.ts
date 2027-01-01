// The launch walk (LEDGER 4kg, 5di): for each of the five launch
// services, a made-up client signs up, picks the service, answers the
// intake chat, reads the brief back, confirms and sends it, in English
// on a 390 px phone, on the stub host (a scripted e-mail proof, a
// scripted intake agent, no paid call, no real order). Pictures are
// kept when SHOTS names a folder.
import { mkdirSync } from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { logoFile } from
  "../../../../packages/marketing/tests/marketing/services/true-answers";
import { chromium, mainText, makeRun, startApp, type Server }
  from "./kit";
import { fileSocialForm } from "./order-kit";

type Page = import("playwright").Page;
const PORT = 3190;
const SHOTS = process.env["SHOTS"];
let app: Server;
let browser: Awaited<ReturnType<typeof chromium.launch>>;

const SERVICES = [
  { id: "website", intake: "website", n: 1 },
  { id: "logo", intake: "logo-identity", n: 2 },
  { id: "social-content", intake: "organic-social", n: 3 },
  { id: "social-campaigns", intake: "paid-social", n: 4 },
  { id: "seo-geo", intake: "search-optimisation", n: 5 },
] as const;

beforeAll(async () => {
  if (SHOTS) mkdirSync(SHOTS, { recursive: true });
  app = await startApp(makeRun(), PORT, { MARKETING_AUTH: "scripted",
    MARKETING_CONNECT: "scripted", MARKETING_SIGNUP: "scripted",
 MARKETING_CHAT_STANDIN: "1",
    APP_ORIGIN: `http://localhost:${PORT}` });
  browser = await chromium.launch();
}, 240_000);
afterAll(async () => { await browser?.close(); app?.stop(); });

const shot = async (p: Page, name: string) => {
  if (SHOTS) await p.screenshot({ path: path.join(SHOTS, `${name}.png`),
    fullPage: true });
};
const fits = (p: Page) => p.evaluate(() =>
  document.documentElement.scrollWidth <= window.innerWidth);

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
}

/** A content order files its form first: it lands on it from the pick;
 * the chat says so when asked for early, and opens once it is filed. */
/** The site's progress while it builds: six stages, one current, and
 * the day it is expected; the private preview shows once a round of
 * the build exists. */
async function progressView(p: Page) {
  await p.goto(`${app.url}/client/orders`);
  await p.locator('a[href^="/client/job/"]').first().click();
  await p.waitForSelector('[data-testid="progress"]', { timeout: 90_000 });
  expect(await p.locator('[data-testid="stage"]').count()).toBe(6);
  expect(await p.locator('[data-state="current"]').count()).toBe(1);
  await shot(p, "website-7-build-progress");
  expect(await fits(p)).toBe(true);
}

/** One message that tells the story: a story line closes only on enough
 * of the client's own words (LEDGER 5dq, 5dv). */
const STORY = "We are a home bakery in Dubai. I started baking for my "
  + "neighbours after work, then orders grew, so I left my job. A "
  + "customer messages us, we agree the cake and the day, bake it that "
  + "morning and deliver it ourselves. We make birthday cakes and weekly "
  + "boxes for families. I like https://example.com/ and @walkcafe";

/** One question a turn: yes to each consent as it is asked, until the
 * list to confirm is shown. */
async function yesToEach(p: Page) {
  const approve = p.locator('[data-testid="approve"]');
  const reply = p.locator('[data-testid="reply"]');
  for (let n = 0; n < 5; n += 1) {
    await approve.or(reply).first().waitFor({ timeout: 60_000 });
    if (await approve.count()) return;
    const said = await p.locator("main").innerText();
    await p.fill("textarea[name=text]", "Yes.");
    await reply.locator("form button").first().click();
    await p.waitForFunction((was: string) => document.querySelector("main")
      ?.innerText !== was, said, { timeout: 60_000 });
  }
  await approve.waitFor({ timeout: 60_000 });
}

/** Sign-up, the service picked at checkout, the chat to its end. */
/** Their first message, with their logo attached where they have one,
 * as a client sends it; a logo order is for a client who has none. */
async function firstMessage(p: Page, intake: string, words: string) {
  if (intake === "logo-identity") {
    await p.fill("textarea[name=text]", words);
    await p.locator('[data-testid="reply"] form button').first().click();
    return;
  }
  // the file form is behind the card's "attach" line: open it first
  await p.locator('[data-testid="reply"] details summary').click();
  const form = p.locator("form", { has: p.locator("input[name=files]") });
  const logo = logoFile();
  await form.locator("input[name=files]").setInputFiles({ name: logo.name,
    mimeType: "image/svg+xml", buffer: Buffer.from(logo.bytes) });
  await form.locator("textarea[name=text]").fill(words);
  await form.locator("button[type=submit]").click();
}

async function walk(s: typeof SERVICES[number]) {
  const ctx = await browser.newContext({ viewport: { width: 390,
    height: 844 }, deviceScaleFactor: SHOTS ? 2 : 1 });
  const p = await ctx.newPage();
  await signUp(p, `walk${s.n}@example.test`, `Walk Cafe ${s.n}`);
  await shot(p, `${s.id}-1-checkout`);
  await p.fill("input[name=days]", "30");
  await p.check(`input[name=service][value=${s.intake}]`);
  await p.locator("[data-testid=order-service]").click();
  if (s.intake === "organic-social") await fileSocialForm(p, shot);
  await p.waitForURL(/\/client\/chat/, { timeout: 90_000 });
  await mainText(p);
  // the chat of the service picked, not another's
  expect(p.url()).toContain(`service=${s.id}`);
  await p.waitForSelector('[data-testid="chat-none"]',
    { timeout: 60_000 });
  await shot(p, `${s.id}-2-chat-start`);
  await p.locator('[data-testid="chat-none"] button').click();
  await p.waitForSelector('[data-testid="reply"]', { timeout: 60_000 });
  await shot(p, `${s.id}-3-first-question`);
  await firstMessage(p, s.intake, STORY + " Yes to all of these. "
    + "I like https://example.com/ and @walkcafe");
  await yesToEach(p);
  // the brief read back: the list of what will be delivered
  expect(await p.locator("main").innerText()).toContain("We deliver");
  await shot(p, `${s.id}-4-read-back`);
  // either the button or the typed yes confirms; both are walked
  if (s.n % 2 === 1) await p.click('[data-testid="approve"]');
  else {
    await p.fill("input[name=text]", "yes");
    await p.click('[data-testid="confirm"]');
  }
  // the one yes files the brief and hands it over at once
  await p.waitForSelector('[data-testid="chat-done"]', { timeout: 60_000 });
  await shot(p, `${s.id}-6-handed-over`);
  expect(await fits(p)).toBe(true);
  if (s.id === "website") await progressView(p);
  await ctx.close();
}

describe("the launch walk, English, 390 px", () => {
  for (const s of SERVICES) {
    it(`${s.id}: sign-up to the signed brief`, async () => {
      await walk(s);
    }, 300_000);
  }
});
