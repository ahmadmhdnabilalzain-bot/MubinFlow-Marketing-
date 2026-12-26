// A walk of one client with several orders on the real app and its
// records: the oldest closed for silence, one delivered, one waiting
// for the client's approval and the newest unpaid. HOME_ORDERS_WALK
// writes what was read, HOME_ORDERS_SHOTS keeps the pictures.
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { marketingCloseForSilence } from "@payroll/marketing/marketing";
import { payOrder } from "../concept-seed";
import { CLIENT, jobWorld } from "../job-world";
import { logoWorld } from "./home-logo-orders";
import { chromium, mainText, signInAs, startApp, type Server }
  from "./kit";

const OUT = process.env["HOME_ORDERS_WALK"];
const SHOTS = process.env["HOME_ORDERS_SHOTS"];
const log: string[] = [];
let app: Server;
let browser: Awaited<ReturnType<typeof chromium.launch>>;
let w: Awaited<ReturnType<typeof jobWorld>>;
let orders: Awaited<ReturnType<typeof logoWorld>>;

beforeAll(async () => {
  process.env["MARKETING_ZIPS_DIR"] = mkdtempSync(
    path.join(tmpdir(), "walk-zips-"));
  w = await jobWorld();
  await payOrder(w.kit, w.orderId);
  const shut = await w.kit.ports.store.transaction(CLIENT, (tx) =>
    marketingCloseForSilence(tx, () => new Date().toISOString(),
      { client: CLIENT, job: w.job, by: { kind: "system", id: "walk" } }));
  if (!shut.ok) throw new Error(shut.message);
  const folder = process.env["MARKETING_RUN_FOLDER"]!;
  orders = await logoWorld(w, path.join(folder, "service"));
  await w.kit.close();
  app = await startApp(folder, 3187, { MARKETING_SERVICE_FOLDER: folder });
  browser = await chromium.launch();
}, 400_000);
afterAll(async () => {
  await browser?.close();
  app?.stop();
  if (OUT) writeFileSync(OUT, `${log.join("\n")}\n`);
});

async function screens(lang: "en" | "ar") {
  const ctx = await browser.newContext({ viewport: { width: 390,
    height: 844 } });
  const page = await ctx.newPage();
  await signInAs(page, app.url, "owner");
  await ctx.addCookies([{ name: "mf_locale", value: lang,
    url: app.url }]);
  const out: Record<string, { text: string; links: string[] }> = {};
  for (const [name, route] of [["home", "/client"],
    ["waiting", "/client/waiting"], ["orders", "/client/orders"],
    ["job", `/client/job/${w.job}`]] as const) {
    await page.goto(app.url + route);
    const text = (await mainText(page)).replace(/\n{2,}/g, "\n");
    const links = await page.locator("main a").evaluateAll(
      (all: Element[]) =>
      all.map((a: Element) => a.getAttribute("href") ?? ""));
    out[name] = { text, links };
    log.push(`== several orders / ${lang} / ${name}`, text.slice(0, 1200));
    if (SHOTS) await page.screenshot({ fullPage: true,
      path: path.join(SHOTS, `${name}-${lang}.png`) });
  }
  await ctx.close();
  return out;
}

describe("a client with several orders", () => {
  it("English: every screen follows every order", async () => {
    const s = await screens("en");
    const review = `/client/logo/${orders.review}`;
    // two things: the brief of the newest, the approval of an older one
    expect(s["home"]!.links).toContain("/client/waiting");
    expect(s["home"]!.text).toMatch(/2 things wait/);
    expect(s["home"]!.text).not.toMatch(/all caught up/);
    expect(s["waiting"]!.links).toContain(review);
    expect(s["waiting"]!.text).not.toMatch(/Nothing waits for you/);
    expect(s["orders"]!.text).toMatch(/Closed: no reply for 30 days/);
    expect(s["orders"]!.text).toMatch(/Delivered/);
    // its list is not answered yet: said so, never "Received"
    expect(s["orders"]!.text).toMatch(/Waiting for your answers/);
    expect(s["orders"]!.text).not.toMatch(/Waiting for payment/);
    expect(s["job"]!.text).not.toMatch(/The build can start/);
  }, 400_000);
  it("Arabic: the same, right to left", async () => {
    const s = await screens("ar");
    expect(s["waiting"]!.links).toContain(`/client/logo/${orders.review}`);
    expect(s["home"]!.links).toContain("/client/waiting");
  }, 400_000);
});
