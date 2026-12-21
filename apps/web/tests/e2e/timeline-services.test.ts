// The timeline of a social and of a logo order in a browser (LEDGER
// 4yn, 4kg), each on a made-up client's store and job records, written
// by the flows' own doors. TIMELINE_SHOTS names a folder for pictures.
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { openFileHost } from "@payroll/marketing-host-file";
import {
  confirmSocialBrief, fileRecords, logoEvents, markLogoPaid,
  markSocialPaid, openLogoOrder, openSocialOrder, type ServiceRecords,
} from "@payroll/marketing-worker-service";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { chromium, mainText, signInAs, startApp, type Server }
  from "./kit";

const SHOTS = process.env["TIMELINE_SHOTS"];
const at = (d: number) => `2026-12-${String(d).padStart(2, "0")}`
  + "T09:00:00.000Z";
const paid = (order: string) => ({ order, paid: true, event: {
  id: "evt-fixture", amount: 100, currency: "aed", at: at(3) } });

async function social(r: ServiceRecords, client: string, order: string) {
  await openSocialOrder(r, { client, order, business: "Fixture Bakery",
    count: 2, regulated: false });
  await confirmSocialBrief(r, client, order, { business: "Fixture",
    sector: "Bakery", goals: "visits", tone: "warm", days: ["Mon"] }, at(2));
  await markSocialPaid(r, client, order, paid(order));
  const piece = (id: string, status: string) =>
    ({ id, status, shownAt: at(6) });
  await r.put("social-order", `${client}/${order}`, { step: "paid",
    since: at(3), made: true, pieces: [piece("p1", "approved"),
      piece("p2", "waiting")] });
  await r.put("social-acts", `${client}/${order}/a1`,
    { id: "a1", piece: "p1", kind: "approve", at: at(7) });
}

async function logo(r: ServiceRecords, client: string, order: string) {
  await openLogoOrder(r, { client, order, at: at(2), regulated: false });
  await markLogoPaid(r, client, order, paid(order));
  const ev = logoEvents(r);
  await ev.add(client, order,
    { kind: "routes", set: 1, routes: 5, at: at(5) });
  await ev.add(client, order,
    { kind: "picked", concept: "r-2", at: at(6) });
  await ev.add(client, order, { kind: "feedback", at: at(8) });
}

const CASES = { social: { service: "organic-social", make: social,
  port: 3185 }, logo: { service: "logo-identity", make: logo,
  port: 3186 } } as const;

async function folderOf(name: keyof typeof CASES) {
  const { service, make } = CASES[name];
  const client = `fixture-${name}`, order = `order-${name}`;
  const folder = mkdtempSync(path.join(tmpdir(), `web-${name}-`));
  const h = await openFileHost(path.join(folder, "host"), {});
  if (!h.ok) throw new Error(h.message);
  const made = await h.host.ports.store.create(client, "signup-order", {
    id: order, client, service, period: { start: "2026-12-07",
      end: "2027-01-05", days: 30 }, tier: "start", lines: [{
      kind: "service", description: "Fixture", quantity: 1, unitFils: 100,
      netFils: 100 }], netFils: 100, grossFils: 100, creditFils: 0,
    state: "awaiting-payment", notices: [], createdAt: at(1) });
  if (!made.ok) throw new Error(made.message);
  await h.host.close();
  await make(fileRecords(path.join(folder, "service")), client, order);
  writeFileSync(path.join(folder, "decisions.json"), JSON.stringify({
    client, people: { owner: { userId: "u-owner-fixture",
      name: "Fixture Owner", role: "client-owner" } } }));
  return folder;
}

let browser: Awaited<ReturnType<typeof chromium.launch>>;
beforeAll(async () => { browser = await chromium.launch(); }, 60_000);
afterAll(async () => { await browser?.close(); });

async function home(app: Server, name: string, lang: "en" | "ar",
  width: number) {
  const ctx = await browser.newContext({ deviceScaleFactor: 2,
    viewport: { width, height: 900 } });
  await ctx.addCookies([{ name: "mf_locale", value: lang, url: app.url }]);
  const p = await ctx.newPage();
  await signInAs(p, app.url, "owner");
  await p.goto(`${app.url}/client`);
  await mainText(p);
  const box = p.locator('[data-testid="order-timeline"]');
  await box.waitFor({ timeout: 90_000 });
  if (SHOTS) {
    await box.evaluate((el: Element) => {
      el.scrollIntoView();
      scrollBy(0, -88);
    });
    await p.screenshot({ path: path.join(SHOTS,
      `${name}-${lang}-${width}.png`) });
  }
  const read = async (mark: string) => p.locator(
    `[data-testid="${mark}"]`).evaluateAll((rows: Element[]) =>
    rows.map((r) => r.getAttribute("data-step")));
  const out = { done: await read("timeline-entry"),
    next: await read("timeline-next"), text: await box.innerText() };
  await ctx.close();
  return out;
}

const WANT = {
  social: { done: ["social-approved", "social-shown", "paid",
    "social-briefed", "order-placed"],
    next: ["social-approve", "social-deliver"] },
  logo: { done: ["logo-changed", "logo-picked", "logo-shown", "paid",
    "order-placed"], next: ["with-us", "logo-kit", "logo-accept",
    "logo-deliver"] },
};

describe.each(["social", "logo"] as const)("a %s order", (name) => {
  let app: Server;
  beforeAll(async () => {
    app = await startApp(await folderOf(name), CASES[name].port,
      { MARKETING_PAYMENTS: "1" });
  }, 240_000);
  afterAll(() => { app?.stop(); });

  it.each([["en", 1440], ["en", 390], ["ar", 1440], ["ar", 390]] as const)(
    "shows its progress in %s at %i px", async (lang, width) => {
      const v = await home(app, name, lang, width);
      expect(v.done).toEqual(WANT[name].done);
      expect(v.next).toEqual(WANT[name].next);
      expect(v.text).not.toMatch(/AED|agent|council|claude|SECRET/i);
    }, 180_000);
});
