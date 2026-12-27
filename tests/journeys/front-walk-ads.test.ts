// The ads plan page the client is mailed to, on the same phone screen
// (rival-gap unit rv-front-walk; see front-walk.test.ts).
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { chromium, mainText, makeRun, startApp }
  from "../../apps/web/tests/e2e/kit";
import { ARABIC } from "./kit";
import {
  as, shot, fits, arabic, opened, has, stop, front, WEB,
} from "./front-walk-kit";

type Page = import("playwright").Page;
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
    front.app = await startApp(makeRun(), 3183, { MARKETING_ADS_FIXTURE:
      path.join(WEB, "tests/e2e/ads-fixture.ts"),
    MARKETING_ADS_FIXTURE_FILE: file });
    front.browser = await chromium.launch();
  }, 240_000);
  afterAll(async () => { await front.browser?.close(); stop(); });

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
    const gone = await p.goto(`${front.app!.url}/ads-preview/${ORDER}/x-plan`);
    expect(gone!.status()).toBe(404);
    expect(await has(p, "button:has-text('Approve')")).toBe(0);
    const m = await as("member");
    await m.p.goto(`${front.app!.url}${PLAN}`);
    await ad(m.p, "cr-meta", "Approve this ad").click();
    await m.p.waitForSelector("main p[role=alert]");
    expect(await m.p.locator("main p[role=alert]").innerText())
      .toContain("Your account cannot do this");
    await m.ctx.close();
    await p.goto(`${front.app!.url}${PLAN}`);
    await p.locator("[data-testid=note-cr-meta]")
      .fill("Show the cake on a blue plate.");
    await ad(p, "cr-meta", "Ask for a change").click();
    expect(await said(p)).toContain("We have your note");
    expect(await mainText(p)).toContain("Changes left for this ad: 1.");
    const anon = await fetch(`${front.app!.url}${PLAN}`,
      { redirect: "manual" });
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
    await p.goto(`${front.app!.url}${PLAN}`);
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
      await p.goto(`${front.app!.url}${PLAN}`); // a clean address, no old note
      await ad(p, c, "الموافقة على هذا الإعلان").click();
      expect(await said(p)).toContain("وصلتنا موافقتكم على هذا الإعلان");
    }
    expect(await has(p, "main button:has-text('الموافقة على هذا')"))
      .toBe(0);
    await shot(p, "ads-ads-approved-ar");
    await p.goto(`${front.app!.url}${PLAN}?lang=en`);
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
    await front.browser.close();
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
    expect(acts.length).toBe(6);
    expect(acts.every((a) => a.by !== "")).toBe(true);
    expect(kept.log.indexOf("start:meta"))
      .toBeGreaterThan(kept.log.indexOf("build:meta"));
    expect(kept.log).toContain("start:tiktok");
  }, 60_000);
});
