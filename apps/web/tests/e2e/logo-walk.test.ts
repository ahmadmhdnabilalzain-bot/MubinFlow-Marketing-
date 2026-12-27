// A live walk of a logo order on the real app and its records: brief
// confirmed, payment, the ideas, a pick, a change in the client's own
// words, acceptance and the files. The pictures are this test's own.
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  fileRecords, logoEvents, logoOrderPorts, logoWorkOf, markLogoPaid,
  openLogoOrder, standInMakers,
} from "@payroll/marketing-worker-service";
import { CLIENT, jobWorld } from "../job-world";
import { payOrder } from "../concept-seed";
import { keepZip } from "@payroll/marketing-worker-service";
import { chromium, mainText, signInAs, startApp, type Server }
  from "./kit";

const OUT = process.env["LOGO_WALK"];
const SHOTS = process.env["LOGO_SHOTS"];
const log: string[] = [];
/** A plain grey rectangle: the test's own picture file. */
const DOT = "iVBORw0KGgoAAAANSUhEUgAAAGAAAAAwCAIAAABhdOiYAAAAU0lEQVR42u3Q"
  + "MQ0AAAwDoPp3ULd1sH8JSCDlFAWCBAkSJEiQIEEIEiRIkCBBggQhSJAgQYIE"
  + "CRKEIEGCBAkSJEiQIAQJEiRIkCBBghAkSJAgQT8MBVRH4SQ5EO4AAAAASUVO"
  + "RK5CYII=";
let app: Server;
let browser: Awaited<ReturnType<typeof chromium.launch>>;
let page: import("playwright").Page;
let order: string;
let records: ReturnType<typeof fileRecords>;
const now = () => new Date().toISOString();

const machine = () => {
  const ev = logoEvents(records);
  const makers = standInMakers(records, ev.list, keepZip);
  return { ev, ports: logoOrderPorts(ev, makers, now) };
};
const run = async (step: string) => {
  const r = await machine().ports.run(CLIENT, order, step, now());
  if (!r.ok) throw new Error(`${step}: ${r.message}`);
};

beforeAll(async () => {
  process.env["MARKETING_ZIPS_DIR"] = mkdtempSync(
    path.join(tmpdir(), "logo-zips-"));
  const w = await jobWorld();
  const start = new Date(Date.now() + 90 * 86_400_000).toISOString()
    .slice(0, 10);
  const c = await w.w.flow.choose(CLIENT, "lean", { start, days: 30 },
    "logo-identity");
  if (!c.ok) throw new Error(c.message);
  order = c.order.id;
  await payOrder(w.kit, order);
  const folder = process.env["MARKETING_RUN_FOLDER"]!;
  records = fileRecords(path.join(folder, "service"));
  await openLogoOrder(records, { client: CLIENT, order, at: now(),
    business: "Kestrel Bakery", regulated: false, confirmedAt: now(),
    intake: { name: "Kestrel Bakery", feelings: "warm", uses: "signs" } });
  await markLogoPaid(records, CLIENT, order, { paid: true, event: {
    id: "evt-walk", amount: 1000, currency: "AED", at: now() } });
  await run("routes");
  const work = await logoWorkOf(records, CLIENT, order);
  for (const s of work.sets) for (const x of s.concepts) {
    Object.assign(x, { picture: { type: "image/png", base64: DOT } });
  }
  await records.put("logo-work", `${CLIENT}/${order}`, work);
  await w.kit.close();
  app = await startApp(folder, 3186, { MARKETING_SERVICE_FOLDER: folder });
  browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390,
    height: 844 } });
  page = await ctx.newPage();
  await signInAs(page, app.url, "owner");
}, 300_000);
afterAll(async () => {
  await browser?.close();
  app?.stop();
  if (OUT) writeFileSync(OUT, `${log.join("\n")}\n`);
});

const open = async (name: string) => {
  await page.goto(`${app.url}/client/logo/${order}`);
  const text = (await mainText(page)).replace(/\n{2,}/g, "\n");
  log.push(`== ${name}`, text);
  if (SHOTS) await page.screenshot({ fullPage: true,
    path: path.join(SHOTS, `${name}.png`) });
  return text;
};
const events = async () => logoEvents(records).list(CLIENT, order);

describe("a logo order, from the ideas to the files", () => {
  it("shows the ideas and takes a pick that can change", async () => {
    expect(await open("ideas")).toContain("Concept 1.5");
    expect(await page.locator("[data-testid=idea] img").count()).toBe(5);
    const src = await page.locator("[data-testid=idea] img").first()
      .getAttribute("src");
    const pic = await page.request.get(`${app.url}${src}`);
    expect([pic.status(), pic.headers()["content-type"]])
      // an idea shown before approval is a marked JPEG preview (4kv)
      .toEqual([200, "image/jpeg"]);
    expect(await page.locator("[data-testid=idea] img").first()
      .evaluate((i: { naturalWidth: number }) => i.naturalWidth)).toBe(1600);
    await page.getByRole("button", { name: "Pick this one" }).nth(1)
      .click();
    await page.getByText("Saved. We have it.").waitFor();
    await page.getByRole("button", { name: "Pick this one" }).nth(0)
      .click();
    await page.getByText("Saved. We have it.").waitFor();
    await expect.poll(async () => (await events()).filter((e) =>
      e.kind === "picked").at(-1)).toMatchObject({ concept: "c1-1" });
    expect(await open("picked")).toContain("You can change your pick");
  }, 200_000);
  it("keeps the client's words and gives them to the maker", async () => {
    await open("feedback");
    await page.locator("[data-testid=feedback] textarea")
      .fill("Warmer colours, please");
    await page.locator("[data-testid=feedback] button[type=submit]")
      .click();
    await page.getByText("Saved. We have it.").waitFor();
    expect((await events()).at(-1)).toMatchObject({ kind: "feedback",
      text: "Warmer colours, please" });
    await run("adjust");
    expect((await logoWorkOf(records, CLIENT, order)).heard).toEqual([
      { step: "adjust", said: "c1-1: Warmer colours, please" }]);
    // the five minutes pass
    const list = (await events()).map((e) => e.kind === "picked"
      ? { ...e, at: new Date(Date.now() - 360_000).toISOString() } : e);
    await records.put("logo-events", `${CLIENT}/${order}`, list);
    const locked = await open("locked");
    expect(locked).toContain("Your pick is locked.");
    expect(locked).not.toContain("Pick this one");
  }, 200_000);
  it("takes a change to the files, then acceptance", async () => {
    for (const s of ["kit", "kit-gates", "approval"]) await run(s);
    await open("files-to-check");
    await page.locator("[data-testid=change] textarea")
      .fill("My phone number is wrong");
    await page.locator("[data-testid=change] input[name=fact]").check();
    await page.locator("[data-testid=change] button[type=submit]").click();
    await page.getByText("Saved. We have it.").waitFor();
    expect((await events()).at(-1)).toMatchObject({
      kind: "revision-asked", text: "My phone number is wrong" });
    for (const s of ["fix", "kit", "kit-gates", "approval"]) await run(s);
    expect((await logoWorkOf(records, CLIENT, order)).heard?.at(-1))
      .toEqual({ step: "fix", said: "logo: My phone number is wrong" });
    await open("review");
    await page.getByRole("button", { name: "I accept these files" })
      .click();
    await page.getByText("Saved. We have it.").waitFor();
    await run("delivery");
    expect(await open("delivered")).toContain("Your files are ready.");
    const href = await page.getByTestId("logo-zip").getAttribute("href");
    const zip = await page.request.get(`${app.url}${href}`);
    expect(zip.status()).toBe(200);
    expect((await zip.body()).subarray(0, 2).toString()).toBe("PK");
  }, 300_000);
  it("shows no other order, and reads right to left", async () => {
    await page.goto(`${app.url}/client/logo/not-mine`);
    expect(await mainText(page)).not.toContain("Concept");
    await page.context().addCookies([{ name: "mf_locale", value: "ar",
      url: app.url }]);
    await open("arabic");
    expect(await page.locator("html").getAttribute("dir")).toBe("rtl");
  }, 200_000);
});
