// The scene chat on a 390 px phone, in English and Arabic (LEDGER 4rl,
// 4lc): the client asks a change, reads it said back, confirms it, and
// the rounds left go down; a signed-out visitor is sent to sign in. The
// seat is the recorded stand-in (tests only); the live seat's run is
// filed in docs/verification/cap-scene-chat.txt.
import { createCited } from
  "../../../../packages/marketing/tests/marketing/services/inputs-kit";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { loadFixture } from
  "../../../../packages/contract/tests/marketing-fixture";
import { chromium, signInAs, startApp, type Server } from "./kit";
import { CLIENT, jobWorld, markPaid } from "../job-world";

let browser: Awaited<ReturnType<typeof chromium.launch>>;
const TURNS = [
  { kind: "scene", changes: { scrollRate: 0.4 },
    say: "I will set the speed to 0.4. Shall I go ahead?" },
  { confirmed: true, say: "Done, I have passed it on." }];
const jobs: Record<string, string> = {};
let app: Server;

/** Each language walks its own order: a round stays open until the
 * maker has done it, and the maker is not part of this walk. Both
 * orders and their delivered builds are made before the app starts. */
async function seed(): Promise<{ folder: string; tune: string }> {
  const w = await jobWorld();
  const later = new Date(Date.now() + 90 * 864e5).toISOString()
    .slice(0, 10);
  const second = await w.w.flow.choose(CLIENT, { start: later, days: 45 },
    "website");
  if (!second.ok || !second.job) throw new Error("no second order");
  jobs["en"] = w.job;
  jobs["ar"] = second.job;
  // made work is shown only for a paid order (LEDGER 5dw)
  await markPaid(w.kit, w.orderId);
  await markPaid(w.kit, second.order.id);
  const tune = mkdtempSync(path.join(tmpdir(), "scene-e2e-"));
  writeFileSync(path.join(tune, "turns.json"), JSON.stringify(
    [...TURNS, ...TURNS]));
  const f = loadFixture("website-build");
  const { release: _r, ...base } = f["envelope"] as { release?: unknown };
  for (const job of [w.job, second.job]) {
    mkdirSync(path.join(tune, CLIENT, job), { recursive: true });
    writeFileSync(path.join(tune, CLIENT, job, "tune.json"),
      JSON.stringify({ preset: "beams",
        tokens: ["#0b6e4f", "#f2e8dc", "#c9803a"] }));
    const put = await createCited(w.kit.ports.store, CLIENT, {
      client: CLIENT, jobNumber: job, envelope: { ...base, client: CLIENT,
        version: 40, status: "signed-off", signOff: {
          by: "operations-manager", date: "2027-07-01" } },
      body: f["body"] } as never);
    if (!put.ok) throw new Error(put.message);
  }
  const folder = process.env["MARKETING_RUN_FOLDER"]!;
  await w.kit.close();
  return { folder, tune };
}
beforeAll(async () => {
  const { folder, tune } = await seed();
  app = await startApp(folder, 3174, { MARKETING_TUNE_FOLDER: tune,
    MARKETING_SCENE_STANDIN: path.join(tune, "turns.json") });
  browser = await chromium.launch();
}, 240_000);
afterAll(async () => { await browser?.close(); app?.stop(); });

const phone = async () => {
  const ctx = await browser.newContext({ viewport: { width: 390,
    height: 844 } });
  const p = await ctx.newPage();
  await signInAs(p, app.url, "owner");
  return { p, ctx };
};
const left = async (p: import("playwright").Page) =>
  (await p.locator('[data-testid="rounds-left"]').innerText());

async function walk(lang: "en" | "ar") {
  const { p, ctx } = await phone();
  await p.goto(`${app.url}/client/job/${jobs[lang]}?lang=${lang}`);
  await p.waitForSelector('[data-testid="scene-chat"]',
    { timeout: 90_000 });
  expect(await p.locator("html").getAttribute("dir"))
    .toBe(lang === "ar" ? "rtl" : "ltr");
  const before = await left(p);
  await p.fill("#scene-words", "Slow the scene down");
  await p.click('[data-testid="scene-chat"] form button');
  await p.waitForSelector('[data-testid="scene-waiting"]',
    { timeout: 60_000 });
  expect(await left(p)).toBe(before); // asked, not yet confirmed
  await p.fill("#scene-words", "yes");
  await p.click('[data-testid="scene-chat"] form button');
  await p.waitForSelector('[data-testid="round"]', { timeout: 60_000 });
  expect(await left(p)).not.toBe(before);
  expect(await p.locator('[data-testid="scene-chat"] form').count())
    .toBe(0); // the round is the maker's to finish
  const wide = await p.evaluate(() => document.documentElement.scrollWidth
    > document.documentElement.clientWidth);
  expect(wide).toBe(false);
  await ctx.close();
}

/** The page's scripts held back, as on a slow phone. */
async function early() {
  const { p, ctx } = await phone();
  let wake = () => {};
  const held = new Promise<void>((done) => { wake = done; });
  await p.route("**/_next/static/**/*.js*", async (r:
    { continue(): Promise<void> }) => {
    await held;
    await r.continue();
  });
  const here = `${app.url}/client/job/${jobs["en"]}?lang=en`;
  await p.goto(here, { waitUntil: "commit" });
  const send = p.locator('[data-testid="scene-chat"] form button');
  await send.waitFor({ timeout: 90_000 });
  await p.fill("#scene-words", "Slow the scene down");
  expect(await send.isDisabled()).toBe(true);
  wake();
  await p.waitForSelector('[data-testid="scene-chat"] form button:enabled',
    { timeout: 60_000 });
  expect(await p.inputValue("#scene-words")).toBe("Slow the scene down");
  expect(p.url()).toBe(here);
  await ctx.close();
}

describe("the scene chat on the job page", () => {
  it("keeps what is typed before the page is awake, and sends nothing",
    early, 300_000);
  it("asks, confirms and uses a round (en, 390 px)", async () => {
    await walk("en");
  }, 180_000);
  it("sends a signed-out visitor to sign in", async () => {
    const ctx = await browser.newContext({ viewport: { width: 390,
      height: 844 } });
    const p = await ctx.newPage();
    await p.goto(`${app.url}/client/job/${jobs["en"]}`);
    expect(p.url()).toContain("/sign-in");
    await ctx.close();
  }, 60_000);
  it("asks, confirms and uses a round (ar, 390 px)", async () => {
    await walk("ar");
  }, 240_000);
});
