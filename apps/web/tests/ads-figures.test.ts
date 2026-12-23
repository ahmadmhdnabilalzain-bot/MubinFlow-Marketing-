// The client's ads figures page (LEDGER 4un): spend, limit and results
// per platform, read from the month's report the job kept, in the app's
// own look, read only, in both languages. The report is made by the
// real report job over recorded platform doors (4uo); the page reads it
// back from a records folder as it does in service.
import { mkdtempSync } from "node:fs";
import { readFileSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import {
  ADS_ORDER_STATE, ADS_REPORT, adsReportJobs, fileRecords,
  type AdsState, type ServiceRecords,
} from "@payroll/marketing-worker-service";
import {
  C, ORDER, rig, START,
} from "../../../packages/worker-service/tests/ads-kit";
import { monthReport } from "../../../packages/worker-service/src/ads-report";
import ar from "../src/messages/ar.json";
import en from "../src/messages/en.json";

let locale: "en" | "ar" = "en";
const seat = { reader: "client", client: "demo-bakery", session: "s1" };
vi.mock("next-intl/server", () => ({
  getLocale: async () => locale,
  getTranslations: async (ns: string) => {
    const walk = (o: unknown, p: string) => p.split(".").reduce(
      (x, k) => (x as Record<string, unknown>)?.[k], o);
    const at = walk(locale === "ar" ? ar : en, ns);
    const t = (key: string, vars: Record<string, string> = {}) =>
      (walk(at, key) as string).replace(/\{(\w+)\}/g,
        (_m, n) => vars[n] ?? "");
    t.has = (key: string) => typeof walk(at, key) === "string";
    return t;
  } }));
vi.mock("../src/server/seat", () => ({
  requireClientPerson: async () => seat }));
vi.mock("../src/server/host", () => ({ kit: async () => ({ ports: {
  identity: { require: async (_s: string, client: string) =>
    client === "demo-bakery" ? { ok: true }
      : { ok: false, code: "not-yours", message: "not yours" } } } }) }));

const T = (spendAed: number, reach: number, clicks: number,
  results: number) => ({ spendAed, reach, clicks, results });
const pp = (platform: string, totalAed: number) => ({ platform,
  adAccountId: "a", dailyAed: 50, days: 30, totalAed });
const folder = mkdtempSync(path.join(tmpdir(), "ads-figures-"));
let records: ServiceRecords;

/** One month, made by the real report job: meta had figures before we
 * started, tiktok had none; tiktok reached its limit and was paused. */
async function seedMonth() {
  const r = rig();
  await r.pay();
  const state = { step: "running", since: START, linked: [], asked: [],
    creatives: {}, reminded: [], seenActs: [], failures: {}, held: {},
    baseline: { meta: T(0, 1000, 40, 4) },
    plan: { id: "o1-plan1", monthlyAed: 3001, totalAed: 3000,
      startDate: "2026-12-02", platforms: [pp("meta", 1500),
        pp("tiktok", 1500)] },
    money: { plan: "o1-plan1", totalAed: 3000, by: "Sara", at: START,
      how: "client-signed-in" },
    built: {}, launched: { meta: { at: START }, tiktok: { at: START } } };
  await r.records.put("ads-order", `${C}/${ORDER}`, state);
  await r.records.put("ads-run", `${C}/${ORDER}`, { days: {},
    paused: { tiktok: "2026-12-20" } });
  const month: Record<string, ReturnType<typeof T>> = {
    meta: T(1480, 4200, 210, 12), tiktok: T(1500, 3000, 90, 5) };
  r.ports.run = { spend: async () => ({ spentAed: 0, results: 0 }),
    pause: async () => {}, totals: async (_c, _o, x) => month[x]! };
  await adsReportJobs(r.e, r.ports, C, "2027-01-02T05:00:00.000Z");
  for (const col of [ADS_REPORT, ADS_ORDER_STATE]) {
    for (const { key, value } of await r.records.list(col)) {
      await records.put(col, key, value);
    }
  }
}

async function page(l: "en" | "ar" = "en") {
  locale = l;
  const { default: Page } = await import(
    "../src/app/client/ads-figures/page");
  return renderToStaticMarkup(await Page());
}
const cells = (h: string, id: string) =>
  [...h.matchAll(new RegExp(`data-testid="${id}"[^>]*>([^<]*)<`, "g"))]
    .map((m) => m[1]!.trim());

beforeAll(async () => {
  process.env["MARKETING_SERVICE_FOLDER"] = folder;
  records = fileRecords(path.join(folder, "service"));
});
beforeEach(() => { locale = "en"; });

describe("the client's ads figures", () => {
  it("says there is nothing yet before the first month is reported",
    async () => {
      const h = await page();
      expect(h).toContain('data-testid="ads-figures-none"');
      expect(h).not.toContain('data-testid="ads-month"');
    });
  it("shows spend, limit and results for each platform", async () => {
    await seedMonth();
    const h = await page();
    expect(h).toContain("Spent AED 2,980 of the AED 3,000 you approved.");
    expect(h).toContain("Facebook and Instagram");
    expect(h).toContain("TikTok");
    expect(cells(h, "spend")).toEqual(["1,480", "1,500"]);
    expect(cells(h, "limit")).toEqual(["of AED 1,500", "of AED 1,500"]);
    expect(cells(h, "results")).toEqual(["12", "5"]);
  });
  it("shows no earlier figure that was not read, and the pause", async () => {
    const h = await page();
    expect(h).toContain("Before we started: 4");
    expect(h).toContain("No earlier figures: none shown");
    expect(h.match(/Paused at its limit/g)).toHaveLength(1);
  });
  /** A month whose report the real code made with a platform (or
   * both) not answering, kept as the job keeps it. */
  async function unreadMonth(order: string, silent: string[]) {
    const s = (await records.get<AdsState>(ADS_ORDER_STATE,
      `${C}/${ORDER}`))!;
    const r = rig();
    r.ports.run.totals = async (_c, _o, x) => {
      if (silent.includes(x)) throw new Error("no answer");
      return T(1500, 3000, 90, 5);
    };
    const rep = await monthReport(r.ports, C, order, s, { start:
      "2027-01-02", days: 30 }, [], "2027-02-02T22:00:00.000Z", true);
    await records.put(ADS_REPORT, `${C}/${order}`, rep);
    await records.put(ADS_ORDER_STATE, `${C}/${order}`, s);
    const h = await page();
    await records.put(ADS_REPORT, `${C}/${order}`, { ...rep, client: "x" });
    return h.split('data-testid="ads-month"').find((x) =>
      x.includes("2027-01-02"))!;
  }
  it("says an unread platform was not read and since when, never 0, and "
    + "keeps it out of the sum", async () => {
    const h = await unreadMonth("o-part", ["meta"]);
    // the day in the UAE, not the day in London
    expect(cells(h, "spend")).toEqual(
      ["Could not be read since 2027-02-03.", "1,500"]);
    expect(cells(h, "results")).toEqual(
      ["Could not be read since 2027-02-03.", "5"]);
    expect(h).toContain("Spent AED 1,500 that we could read, of the AED "
      + "3,000 you approved. Not in this sum: Facebook and Instagram, "
      + "not read since 2027-02-03.");
    expect(h).not.toMatch(/>0</);
    expect(h).not.toContain("Spent AED 1,500 of");
  });
  it("shows no sum at all when nothing was read", async () => {
    const h = await unreadMonth("o-none", ["meta", "tiktok"]);
    expect(h).toContain("We could not read what was spent since "
      + "2027-02-03, so no sum is shown. You approved AED 3,000.");
    expect(h).not.toMatch(/>0<|AED 0\b|Spent AED/);
  });
  it("reads a report kept before the mark as it did", async () => {
    const row = { platform: "meta", before: null, change: {},
      now: { spendAed: 0, clicks: 0, results: 0 } };
    await records.put(ADS_REPORT, `${C}/o-old`, { client: C,
      order: "o-old", from: "2026-10-02", to: "2026-10-31", rows: [row],
      spentAed: 0, approvedAed: 500, pausedAt: [], madeAt: START,
      before: { from: "", to: "" } });
    const h = (await page()).split('data-testid="ads-month"').find((x) =>
      x.includes("2026-10-02"))!;
    expect(cells(h, "spend")).toEqual(["0"]);
    expect(h).toContain("Spent AED 0 of the AED 500 you approved.");
    await records.put(ADS_REPORT, `${C}/o-old`, { client: "x",
      order: "o-old", from: "", to: "", rows: [] });
  });
  it("is read only: no form, field, button or action", async () => {
    const h = await page();
    expect(h).not.toMatch(/<(form|input|button|select|textarea)\b/);
    const src = readFileSync("src/app/client/ads-figures/page.tsx", "utf8");
    expect(src).not.toMatch(/use server|action=/);
    expect(readdirSync("src/app/client/ads-figures")).toEqual(["page.tsx"]);
  });
  it("is in Arabic as well, numbers kept left to right", async () => {
    const h = await page("ar");
    expect(h).toContain("أرقام إعلاناتكم");
    expect(h).toContain("Facebook وInstagram");
    expect(h).toContain("صُرف 2,980 درهماً من 3,000 درهماً");
    expect(h).toContain('dir="ltr"');
    expect(h).not.toMatch(/\{\w+\}/);
    expect(h).not.toContain("Spent AED");
  });
  it("has every word in both languages", () => {
    const keys = (o: unknown, p = ""): string[] => Object.entries(
      o as Record<string, unknown>).flatMap(([k, v]) =>
      typeof v === "object" ? keys(v, `${p}${k}.`) : [`${p}${k}`]);
    expect(keys(ar.me.adsFigures)).toEqual(keys(en.me.adsFigures));
    expect(ar.titles.clientAdsFigures).toBeTruthy();
    expect(en.titles.clientAdsFigures).toBeTruthy();
  });
  it("never shows another client's month", async () => {
    await records.put(ADS_REPORT, "olive-cafe/o9", { client: "olive-cafe",
      order: "o9", from: "2026-12-02", to: "2026-12-31", rows: [],
      spentAed: 777, approvedAed: 888, pausedAt: [], madeAt: START,
      before: { from: "", to: "" } });
    const { adsFiguresFor } = await import("../src/server/ads-figures");
    const mine = await adsFiguresFor(seat as never, "demo-bakery");
    expect(mine.ok && mine.value.map((m) => m.order)).toEqual([ORDER]);
    expect(await page()).not.toContain("777");
    const other = await adsFiguresFor(seat as never, "olive-cafe");
    expect(other.ok).toBe(false);
  });
  it("carries no rival's name, in either language or on the page",
    async () => {
      const rivals = new Set<string>();
      for (const f of readdirSync("../../org/rival-gaps")
        .filter((n) => n.endsWith(".json"))) {
        const rows = JSON.parse(readFileSync(path.join("../../org/rival-gaps",
          f), "utf8"));
        for (const x of (rows.rows ?? rows) as { rival?: string }[]) {
          if (x.rival) rivals.add(x.rival.toLowerCase());
        }
      }
      expect(rivals.size).toBeGreaterThan(5);
      const all = `${await page()}${await page("ar")}`
        + JSON.stringify([en.me.adsFigures, ar.me.adsFigures]);
      for (const name of rivals) {
        expect(all.toLowerCase()).not.toContain(name);
      }
    });
});
