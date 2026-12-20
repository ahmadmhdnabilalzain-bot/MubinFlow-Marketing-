// The client's front walked on the real screens (rival-gap unit
// rv-front-walk; LEDGER 4kg, 4un, 4ro, 4rl). A real phone-sized browser
// signs in to the running application on a made-up client and sees,
// comments on and approves a post; opens a website concept preview and
// the concept screen; reads the plan and the figures; in English and in
// Arabic. Then the stored approval is read as the publishing gate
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
const TILE_FINDING = "the concept preview viewer never draws: every tile "
  + "request answers 500 (the tile route reads PREVIEW_TOKEN_HEADER from "
  + "a 'use client' module, so it is a client reference on the server)";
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
    expect(text).toContain("Sent back, with the maker");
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
    + "languages; its tiles fail (reported)", async () => {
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
    // FINDING (reported, not fixed here): TILE_FINDING. When the route is
    // fixed this line fails: file the pass, then expect 200 instead.
    expect([...new Set(tiles)], TILE_FINDING).toEqual([500]);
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
