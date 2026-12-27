// The client's front walked on the real screens (rival-gap unit
// rv-front-walk; LEDGER 4kg, 4un, 4ro, 4rl). A real phone-sized browser
// signs in to the running application on a made-up client and sees,
// comments on and approves a post; opens a website concept preview and
// the concept screen; reads the plan and the figures; in English and in
// Arabic. The ads plan page the client is mailed to is walked on the
// same phone screen over the real ads order machine (recorded
// platforms): asking a change and approving the money, in both
// languages. Then the stored approval is read as the publishing gate
// reads it. A screen that fails is
// named as a finding and never fixed here. The machines are asked in
// front-walk-machines.test.ts.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  chromium, mainText, makeRun, signInAs, startApp, type Server,
} from "../../apps/web/tests/e2e/kit";
import { jobWorld } from "../../apps/web/tests/job-world";
import { payOrder, pictureOf, seedConceptDoc, seedPreviews }
  from "../../apps/web/tests/concept-seed";
import { ARABIC } from "./kit";

type Page = import("playwright").Page;
const WEB = path.resolve(import.meta.dirname, "../../apps/web");
const SHOTS = process.env["SHOTS"];
const CLIENT = "demo-bakery", JOB = "WEB-0001";
const id = (n: string) => `00000000-0000-4000-8000-000000b00${n}`;
const GATE = ["scheduled", "publishing", "public"];
const TILE_ASKED = "the concept preview viewer draws: every tile request "
  + "answers 200 (the route once read PREVIEW_TOKEN_HEADER from a 'use "
  + "client' module and answered 500)";
let browser: Awaited<ReturnType<typeof chromium.launch>>;
let app: Server | undefined;

const as = async (person: string) => {
  const ctx = await browser.newContext({ viewport: { width: 390,
    height: 844 }, deviceScaleFactor: SHOTS ? 2 : 1 });
  const p = await ctx.newPage();
  await signInAs(p, app!.url, person);
  return { p, ctx };
};
const shot = async (p: Page, name: string) => {
  if (SHOTS) await p.screenshot({ fullPage: true,
    path: path.join(SHOTS, `${name}.png`) });
};
const fits = (p: Page) => p.evaluate(() =>
  document.documentElement.scrollWidth <= window.innerWidth);
const arabic = async (p: Page) => {
  await p.click("form button[lang=ar]");
  await p.waitForSelector("html[dir=rtl]");
};
const loaded = (p: Page) => p.locator("main img").evaluateAll((l) =>
  l.map((i) => (i as HTMLImageElement).naturalWidth > 0));
/** Looks at each picture, as a client scrolling does, and waits until
 * every one has finished or failed: a lazy one does not hold back the
 * page's load. A failed one has no width and fails the test. */
const allLoaded = async (p: Page) => {
  for (const i of await p.locator("main img").all()) {
    await i.scrollIntoViewIfNeeded();
  }
  await p.waitForFunction(() => [...document.querySelectorAll("main img")]
    .every((i) => (i as HTMLImageElement).complete));
};
const opened = async (p: Page, route: string) => {
  await p.goto(`${app!.url}${route}`);
  return mainText(p);
};
const has = (p: Page, sel: string) => p.locator(sel).count();
const stop = () => { app?.stop(); app = undefined; };
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

type Row = { state: string; by: string };
type Gate = "sentBack" | "approved" | "returned";
/** The action records of the run folder as the publishing gate reads
 * them, read by a second process once the application has stopped (a
 * run folder is held by one process at a time). */
function rowsOf(folder: string): Record<Gate, Row> {
  const ids = { sentBack: id("065"), approved: id("066"),
    returned: id("203") };
  const code = `(async () => { const { kit } = await import(${
    JSON.stringify(path.join(WEB, "src/server/host.ts"))});
    const k = await kit(); const out = {};
    for (const [n, a] of Object.entries(${JSON.stringify(ids)})) {
      const g = await k.ports.store.get("${CLIENT}", "action", a);
      out[n] = g.ok ? { state: g.record.state,
        by: g.record.allowedBy.by } : g.message;
    }
    console.log("ROWS " + JSON.stringify(out)); await k.close(); })();`;
  for (let i = 0; i < 10; i++) {
    const r = spawnSync("npx", ["tsx", "-e", code], { cwd: WEB,
      encoding: "utf8", env: { ...process.env,
        MARKETING_RUN_FOLDER: folder } });
    const m = /ROWS (.*)/.exec(r.stdout);
    if (m) return JSON.parse(m[1]!) as Record<Gate, Row>;
    if (!/locked/.test(r.stderr + r.stdout)) throw new Error(r.stderr);
    spawnSync("sleep", ["1"]);
  }
  throw new Error("the run folder stayed locked");
}

describe("a website concept screen while the site is not yet built", () => {
  let job = "";
  beforeAll(async () => {
    delete (globalThis as { __mubin?: unknown }).__mubin;
    process.chdir(WEB);
    const w = await jobWorld();
    job = w.job;
    await seedPreviews(w.kit, w.job);
    await seedConceptDoc(w.kit, w.job);
    await payOrder(w.kit, w.orderId);
    const folder = process.env["MARKETING_RUN_FOLDER"] as string;
    await w.kit.close();
    delete (globalThis as { __mubin?: unknown }).__mubin;
    await wait(1_500);
    app = await startApp(folder, 3182);
    browser = await chromium.launch();
  }, 240_000);
  afterAll(async () => { await browser?.close(); stop(); });

  it("shows the five concept pictures, no staging link yet, in both "
    + "languages", async () => {
    const { p, ctx } = await as("owner");
    const text = await opened(p, `/client/job/${job}/concepts`);
    expect(await has(p, "input[name=concept]")).toBe(5);
    await allLoaded(p);
    expect((await loaded(p)).length).toBeGreaterThanOrEqual(5);
    expect((await loaded(p)).every(Boolean)).toBe(true);
    expect(text.length).toBeGreaterThan(40);
    await shot(p, "concepts-en");
    await opened(p, `/client/job/${job}`);
    expect(await has(p, "[data-testid=staging]")).toBe(0);
    await shot(p, "job-building-en");
    await arabic(p);
    expect(ARABIC.test(await opened(p, `/client/job/${job}/concepts`)))
      .toBe(true);
    expect(await fits(p)).toBe(true);
    await shot(p, "concepts-ar");
    await ctx.close();
  }, 180_000);
});

describe("the client's front on the real screens (made-up bakery)", () => {
  let folder = "";
  beforeAll(async () => {
    folder = makeRun();
    for (const s of ["add-pieces", "add-returned", "add-figures"]) {
      const r = spawnSync("npx", ["tsx", `scripts/${s}.ts`, folder],
        { cwd: WEB, encoding: "utf8" });
      if (r.status !== 0) throw new Error(r.stderr || r.stdout);
    }
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "fw-preview-"));
    fs.mkdirSync(path.join(dir, CLIENT, JOB), { recursive: true });
    fs.writeFileSync(path.join(dir, CLIENT, JOB, "preview.jpg"),
      pictureOf(0));
    if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
    app = await startApp(folder, 3181, { MARKETING_PREVIEW_FOLDER: dir,
      MARKETING_PREVIEW_KEY: "front-walk-key-0123456789abcdef" });
    browser = await chromium.launch();
  }, 240_000);
  afterAll(async () => { await browser?.close(); stop(); });

  it("shows a post that waits: picture, words, the ask, yes or no "
    + "(English)", async () => {
    const { p, ctx } = await as("owner");
    const text = await opened(p, `/client/piece/${id("001")}`);
    expect(text).toContain("Waiting for you");
    expect(text).toContain("Fresh from the oven");
    expect(text).toContain("Silence counts as approval");
    await allLoaded(p);
    expect((await loaded(p)).length).toBeGreaterThan(0);
    expect((await loaded(p)).every(Boolean)).toBe(true);
    expect(await has(p, "button:has-text('Approve')")).toBe(1);
    expect(await has(p, "summary:has-text('Say no')")).toBe(1);
    expect(await fits(p)).toBe(true);
    await shot(p, "piece-asked-en");
    await ctx.close();
  }, 120_000);

  it("takes a comment on a post and sends it back; a member cannot "
    + "answer (English)", async () => {
    const m = await as("member");
    await m.p.goto(`${app!.url}/client/piece/${id("001")}`);
    await m.p.click("button:has-text('Approve')");
    await m.p.waitForSelector("main [role=alert]");
    expect(await m.p.locator("main [role=alert]").innerText())
      .toContain("Your account cannot do this.");
    await m.ctx.close();
    const { p, ctx } = await as("owner");
    await p.goto(`${app!.url}/client/piece/${id("001")}`);
    await p.click("summary:has-text('Say no')");
    await p.fill("textarea[name=comment]", "Use the blue cup.");
    await p.click("button:has-text('Send')");
    await p.waitForSelector("main [role=status]");
    const text = await mainText(p);
    // no maker takes this piece up, so a person has it
    expect(text).toContain("Sent back, with our team");
    expect(text).toContain("With our team. We will come back to you.");
    expect(text).toContain("Nothing is asked of you");
    expect(await has(p, "button:has-text('Approve')")).toBe(0);
    await shot(p, "piece-sent-back-en");
    await ctx.close();
  }, 120_000);

  it("approves a returned post in one touch (English)", async () => {
    const { p, ctx } = await as("owner");
    expect(await opened(p, `/client/piece/${id("003")}`))
      .toContain("Version 2");
    await p.click("button:has-text('Approve')");
    await p.waitForSelector("main [role=status]");
    expect(await mainText(p)).toContain("Nothing is asked of you");
    expect(await has(p, "button:has-text('Approve')")).toBe(0);
    await shot(p, "piece-approved-en");
    await ctx.close();
  }, 120_000);

  it("shows and approves a post in Arabic, right to left", async () => {
    const { p, ctx } = await as("owner");
    await p.goto(`${app!.url}/client/piece/${id("002")}`);
    await arabic(p);
    const text = await mainText(p);
    for (const w of ["بانتظارك", "موافقة", "قل لا"]) {
      expect(text).toContain(w);
    }
    expect(await fits(p)).toBe(true);
    await shot(p, "piece-asked-ar");
    await p.click("button:has-text('موافقة')");
    await p.waitForSelector("main [role=status]");
    expect(await mainText(p)).toContain("لا يُطلب منك شيء");
    await shot(p, "piece-approved-ar");
    await ctx.close();
  }, 120_000);

  it("opens the concept preview viewer behind a signed link, both "
    + "languages; its tiles load", async () => {
    const { p, ctx } = await as("owner");
    const tiles: number[] = [];
    p.on("response", (r) => { if (r.url().includes("/tile?")) {
      tiles.push(r.status()); } });
    await p.goto(`${app!.url}/client/preview/${JOB}`);
    await p.waitForSelector("canvas[role=img]");
    await p.waitForTimeout(6_000);
    expect(await has(p, "main img")).toBe(0);
    expect(await p.locator("main").innerHTML()).not.toContain("preview.jpg");
    await shot(p, "preview-viewer-en");
    await arabic(p);
    expect(await p.locator("canvas[role=img]").getAttribute("aria-label"))
      .toBe("معاينة");
    await shot(p, "preview-viewer-ar");
    await p.goto(`${app!.url}/client/preview/WEB-0002`);
    await p.waitForTimeout(1_500);
    expect(await has(p, "canvas")).toBe(0);
    const anon = await fetch(`${app!.url}/client/preview/${JOB}`,
      { redirect: "manual" });
    expect([302, 303, 307, 308]).toContain(anon.status);
    process.stdout.write(`tile answers: ${tiles.join(",")}\n`);
    expect(tiles.length).toBeGreaterThan(0);
    expect([...new Set(tiles)], TILE_ASKED).toEqual([200]);
    await ctx.close();
  }, 120_000);

  it("reads the plan and the figures in both languages", async () => {
    const { p, ctx } = await as("owner");
    const routes = ["/client/plan", "/client/figures"];
    for (const lang of ["en", "ar"] as const) {
      if (lang === "ar") await arabic(p);
      for (const route of routes) {
        const text = await opened(p, route);
        expect(text.length).toBeGreaterThan(40);
        expect(text).not.toMatch(/VAT|ضريبة/);
        if (lang === "ar") expect(ARABIC.test(text)).toBe(true);
        expect(await fits(p)).toBe(true);
        await shot(p, `${route.split("/").pop()}-${lang}`);
      }
    }
    await ctx.close();
  }, 120_000);

  it("keeps the approval where the publishing gate reads it: sent "
    + "back stays 'awaiting'; approved leaves it; none is published",
  async () => {
    await browser.close();
    stop(); // one process holds the run folder at a time
    const seen = rowsOf(folder);
    process.stdout.write(`gate rows: ${JSON.stringify(seen)}\n`);
    expect(seen.sentBack.by).toBe("awaiting");
    expect(seen.approved.by).not.toBe("awaiting");
    expect(seen.returned.by).not.toBe("awaiting");
    for (const s of Object.values(seen)) expect(GATE).not.toContain(s.state);
  }, 120_000);
});

const ORDER = "o1", PLAN = "/ads-preview/o1/o1-plan1";
const AR_WORDS = ["خطة إعلاناتكم", "الموافقة على هذا الإعلان",
  "اطلبوا تعديلاً"];
type Kept = { rows: Record<string, Record<string, { kind: string;
  by: string; totalAed?: number; creative?: string }>>; log: string[];
  sent: Record<string, string[]> };
type Ads = { creatives: Record<string, { status: string; how?: string;
  creative: { text: { en: string; ar: string } } }> };
const OWN = { en: "Our own words: the cake is ready at nine.",
  ar: "كلماتنا: الكيك جاهز الساعة التاسعة." };

describe("the ads plan page the client is mailed to (phone screen, "
  + "recorded platforms)", () => {
  let file = "";
  const ad = (p: Page, c: string, b: string) =>
    p.locator(`[data-testid=ad-${c}] button:has-text("${b}")`);
  const said = async (p: Page) => {
    await p.waitForSelector("main p[role=status]");
    return p.locator("main p[role=status]").innerText();
  };
  beforeAll(async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "fw-ads-"));
    file = path.join(dir, "ads.json");
    app = await startApp(makeRun(), 3183, { MARKETING_ADS_FIXTURE:
      path.join(WEB, "tests/e2e/ads-fixture.ts"),
    MARKETING_ADS_FIXTURE_FILE: file });
    browser = await chromium.launch();
  }, 240_000);
  afterAll(async () => { await browser?.close(); stop(); });

  it("shows the budget and both ads, asks no money yet; a member is "
    + "refused; a change is asked (English)", async () => {
    const { p, ctx } = await as("owner");
    const text = await opened(p, PLAN);
    for (const w of ["Your ads plan", "Nothing is spent until you approve",
      "AED 12000", "You can approve the budget once every ad is ready"]) {
      expect(text).toContain(w);
    }
    expect(text).not.toMatch(/VAT|fee/i);
    expect(await has(p, "[data-testid=approve-money]")).toBe(0);
    expect(await has(p, "main button:has-text('Approve this ad')")).toBe(2);
    expect(await p.locator("[lang=ar]").first().innerText())
      .toMatch(ARABIC);
    expect(await has(p, "form button[lang=ar]")).toBe(1);
    expect(await fits(p)).toBe(true);
    await shot(p, "ads-plan-en");
    const gone = await p.goto(`${app!.url}/ads-preview/${ORDER}/x-plan`);
    expect(gone!.status()).toBe(404);
    expect(await has(p, "button:has-text('Approve')")).toBe(0);
    const m = await as("member");
    await m.p.goto(`${app!.url}${PLAN}`);
    await ad(m.p, "cr-meta", "Approve this ad").click();
    await m.p.waitForSelector("main p[role=alert]");
    expect(await m.p.locator("main p[role=alert]").innerText())
      .toContain("Your account cannot do this");
    await m.ctx.close();
    await p.goto(`${app!.url}${PLAN}`);
    await p.locator("[data-testid=note-cr-meta]")
      .fill("Show the cake on a blue plate.");
    await ad(p, "cr-meta", "Ask for a change").click();
    expect(await said(p)).toContain("We have your note");
    expect(await mainText(p)).toContain("Changes left for this ad: 1.");
    const anon = await fetch(`${app!.url}${PLAN}`, { redirect: "manual" });
    expect([302, 303, 307, 308]).toContain(anon.status);
    await ctx.close();
  }, 180_000);

  it("takes the client's own words for an ad, in a form of their own "
    + "that is closed until asked for", async () => {
    const { p, ctx } = await as("owner");
    await opened(p, PLAN);
    const form = p.locator("[data-testid=ad-cr-meta] details");
    const note = p.locator("[data-testid=note-cr-meta]");
    expect(await form.locator("textarea").first().isVisible()).toBe(false);
    expect(await note.isVisible()).toBe(true);
    await shot(p, "ads-words-closed-en");
    await p.click("[data-testid=edit-cr-meta]");
    await form.locator("textarea[name=en]").fill(OWN.en);
    await form.locator("textarea[name=ar]").fill(OWN.ar);
    expect(await fits(p)).toBe(true);
    await shot(p, "ads-words-open-en");
    await form.locator("button[type=submit]").click();
    expect(await said(p)).toContain("Saved. Please approve them.");
    const card = await p.locator("[data-testid=ad-cr-meta]").innerText();
    expect(card).toContain(OWN.en);
    expect(card).toContain(OWN.ar);
    await ctx.close();
  }, 180_000);

  it("takes a change and the approvals in Arabic, right to left, "
    + "and then the money in English", async () => {
    const { p, ctx } = await as("owner");
    await p.goto(`${app!.url}${PLAN}`);
    await arabic(p);
    const text = await mainText(p);
    for (const w of AR_WORDS) expect(text).toContain(w);
    expect(await fits(p)).toBe(true);
    await shot(p, "ads-plan-ar");
    await p.locator("[data-testid=note-cr-tiktok]")
      .fill("أضيفوا صورة الخبز الطازج.");
    await ad(p, "cr-tiktok", "اطلبوا تعديلاً").click();
    expect(await said(p)).toContain("وصلتنا ملاحظتكم");
    for (const c of ["cr-meta", "cr-tiktok"]) {
      await p.goto(`${app!.url}${PLAN}`); // a clean address, no old note
      await ad(p, c, "الموافقة على هذا الإعلان").click();
      expect(await said(p)).toContain("وصلتنا موافقتكم على هذا الإعلان");
    }
    expect(await has(p, "main button:has-text('الموافقة على هذا')"))
      .toBe(0);
    await shot(p, "ads-ads-approved-ar");
    await p.goto(`${app!.url}${PLAN}?lang=en`);
    expect(await has(p, "[data-testid=approve-money]")).toBe(1);
    expect(await p.locator("[data-testid=approve-money]").innerText())
      .toContain("Approve AED 12000");
    await shot(p, "ads-money-asked-en");
    await p.click("[data-testid=approve-money]");
    expect(await said(p)).toContain("Your budget approval is received");
    expect(await p.locator("[data-testid=money-done]").innerText())
      .toContain("You approved this budget");
    expect(await has(p, "[data-testid=approve-money]")).toBe(0);
    expect(await fits(p)).toBe(true);
    await shot(p, "ads-money-done-en");
    await arabic(p);
    expect(await p.locator("[data-testid=money-done]").innerText())
      .toContain("وافقتم على هذه الميزانية");
    await ctx.close();
  }, 180_000);

  it("kept the client's own acts and started the campaigns only after "
    + "the money act", async () => {
    await browser.close();
    stop();
    const kept = JSON.parse(fs.readFileSync(file, "utf8")) as Kept;
    const acts = Object.values(kept.rows["ads-act-row"] ?? {});
    process.stdout.write(`ads acts: ${JSON.stringify(acts.map((a) =>
      `${a.kind}:${a.by}`))} log: ${kept.log.join(",")}\n`);
    // the member's refused tap wrote nothing: two approvals, two changes
    // and the client's own words once
    expect(acts.map((a) => a.kind).sort()).toEqual(["approve-creative",
      "approve-creative", "approve-money", "edit", "revise", "revise"]);
    // the client's own words are what was approved and what was sent
    const held = kept.rows["ads-order"]!["demo-bakery/o1"] as never as Ads;
    const own = held.creatives["cr-meta"]!;
    expect(own.creative.text).toEqual(OWN);
    expect(own).toMatchObject({ status: "approved",
      how: "client-signed-in" });
    expect(kept.sent["meta"]).toEqual([OWN.en]);
    expect(acts.filter((a) => a.kind === "approve-money")).toHaveLength(1);
    expect(acts.find((a) => a.kind === "approve-money")?.totalAed)
      .toBe(12000);
    expect(acts.filter((a) => a.kind === "revise")).toHaveLength(2);
    expect(acts.every((a) => a.by !== "")).toBe(true);
    expect(kept.log.indexOf("start:meta"))
      .toBeGreaterThan(kept.log.indexOf("build:meta"));
    expect(kept.log).toContain("start:tiktok");
  }, 60_000);
});
