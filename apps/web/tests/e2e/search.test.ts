// The client's doors on the search order (LEDGER 4ry, 4sy), in a real
// browser, signed in: the preview link in the client's messages opens
// the change set in English and in Arabic, the buttons approve it or
// send a revision round (two are included).
import { spawnSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { fileRecords, type SearchOrder }
  from "@payroll/marketing-worker-service";
import { chromium, mainText, makeRun, signInAs, startApp, type Server, loaded }
  from "./kit";

const WEB = path.resolve(import.meta.dirname, "../..");
let app: Server;
let browser: Awaited<ReturnType<typeof chromium.launch>>;
const REPORT = "Your month in search: more people found you.";
const seed = (folder: string, id: string, client = "demo-bakery") => {
  const r = spawnSync("npx", ["tsx", "scripts/add-search-order.ts", folder,
    client, id], { cwd: WEB, encoding: "utf8" });
  if (r.status !== 0) throw new Error(r.stderr || r.stdout);
};
let records: string;
let dev: () => Promise<Server>;
beforeAll(async () => {
  const run = makeRun();
  records = mkdtempSync(path.join(tmpdir(), "web-records-"));
  for (const id of ["S1", "S2", "S3"]) seed(records, id);
  // S4 has its month's report filed; S5 is another client's
  seed(records, "S4");
  seed(records, "S5", "other-client");
  const kept = fileRecords(records);
  for (const key of ["demo-bakery/S4", "other-client/S5"]) {
    const o = (await kept.get<SearchOrder>("search-order", key))!;
    o.report = { text: REPORT, madeAt: new Date().toISOString() };
    await kept.put("search-order", key, o);
  }
  await kept.put("client-message", "demo-bakery/search/S4/report", {
    client: "demo-bakery", key: "search/S4/report", kind: "stage",
    at: new Date().toISOString(), en: "Your monthly report is ready.",
    ar: "Your monthly report is ready.", queued: true,
    link: "/client/messages/report/S4" });
  dev = () => startApp(run, 3152, { MARKETING_SERVICE_FOLDER: records });
  app = await dev();
  browser = await chromium.launch();
}, 300_000);
afterAll(async () => { await browser?.close(); app?.stop(); });

async function as(person = "owner", width = 390) {
  const ctx = await browser.newContext({ viewport: { width, height: 844 } });
  const p = await ctx.newPage();
  await signInAs(p, app.url, person);
  return { p, ctx };
}
const main = mainText;
const at = (id: string, lang = "en") =>
  `/client/messages?piece=search/${id}&lang=${lang}`;

describe("the search order's client doors", () => {
  it("needs a signed-in person", async () => {
    const ctx = await browser.newContext();
    const p = await ctx.newPage();
    await p.goto(`${app.url}${at("S1")}`);
    expect(p.url()).toContain("/sign-in");
    await ctx.close();
  }, 120_000);

  it("lists the preview mail with a link that opens the set", async () => {
    const { p, ctx } = await as();
    await p.goto(`${app.url}/client/messages`);
    expect(await main(p)).toContain("Ready to read");
    await p.click("main a:has-text('Read it')");
    await p.waitForSelector("main ol");
    expect(p.url()).toContain("piece=search");
    await ctx.close();
  }, 180_000);

  it("shows the change set in English and in Arabic, right to left",
    async () => {
      const { p, ctx } = await as();
      await p.goto(`${app.url}${at("S1")}`);
      const en = await main(p);
      expect(en).toContain("Your change set");
      expect(en).toContain("Approve the change set");
      expect(await p.locator("main li").count()).toBeGreaterThan(2);
      await p.goto(`${app.url}${at("S1", "ar")}`);
      expect(await p.locator("html").getAttribute("dir")).toBe("rtl");
      expect(await main(p)).toContain("مجموعة تغييراتك");
      await ctx.close();
    }, 180_000);

  it("the report's link shows the filed report to its client only, "
    + "and still after a restart", async () => {
    const link = (id: string) => `/client/messages/report/${id}`;
    const { p, ctx } = await as();
    await p.goto(`${app.url}/client/messages`);
    await p.click("main a[href$='/client/messages/report/S4']");
    await p.waitForSelector("[data-testid=search-report]");
    expect(await main(p)).toContain(REPORT);
    const other = await p.goto(`${app.url}${link("S5")}`);
    await p.waitForLoadState("networkidle");
    expect(await p.content()).not.toContain(REPORT);
    expect(other?.status()).toBe(404);
    app.stop();
    app = await dev();
    const again = await as();
    await again.p.goto(`${app.url}${link("S4")}`);
    await again.p.waitForSelector("[data-testid=search-report]");
    expect(await main(again.p)).toContain(REPORT);
    await again.ctx.close();
    await ctx.close();
  }, 300_000);

  it("approve keeps the set approved and takes the buttons away",
    async () => {
      const { p, ctx } = await as();
      await p.goto(`${app.url}${at("S2")}`);
      await p.click("button:has-text('Approve the change set')");
      await p.waitForSelector("main [role=status]");
      const t = await main(p);
      expect(t).toContain("You approved it.");
      expect(await p.locator("button:has-text('Approve')").count())
        .toBe(0);
      await ctx.close();
    }, 180_000);

  it("a comment starts a revision round (two are included)",
    async () => {
      const { p, ctx } = await as();
      await p.goto(`${app.url}${at("S3")}`);
      await p.click("summary:has-text('Send comments')");
      await p.fill("textarea[name=comment]", "change the title wording");
      await p.click("button:has-text('Send for revision')");
      await p.waitForSelector("main [role=status]");
      await p.goto(`${app.url}${at("S3")}`);
      // the first of two rounds: it is being redone, none is used up
      const after = await main(p);
      expect(after).toMatch(/preparing/i);
      expect(after).not.toMatch(/revision rounds are used/i);
      await ctx.close();
    }, 180_000);

  it("has a Messages tab in the navigation, in English and in Arabic",
    async () => {
      for (const [width, lang, name] of [[390, "en", "Messages"],
        [1280, "en", "Messages"], [390, "ar", "الرسائل"],
        [1280, "ar", "الرسائل"]] as const) {
        const { p, ctx } = await as("owner", width);
        await p.goto(`${app.url}/client?lang=${lang}`);
        const nav = p.locator("nav[aria-label]:visible");
        await nav.locator(`a:has-text('${name}')`).first().click();
        await p.waitForURL("**/client/messages**");
        const cur = nav.locator("a[aria-current=page]");
        expect(await cur.innerText()).toContain(name);
        // the chat keeps its own tab, with its own name
        await loaded(p);
        expect(await nav.locator("a[href$='/client/chat']").count())
          .toBe(1);
        await ctx.close();
      }
    }, 240_000);
});
