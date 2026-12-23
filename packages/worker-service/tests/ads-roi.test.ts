// The month's report adds the client's own recorded sales and enquiries
// (conversions) and the places they met us (attribution), in the common
// results wording (rv-k-roi): what was seen, by whom, over what period;
// what is not known; an estimate says it is one; no cause, no return.
// The platform doors and the client's records are recorded stand-ins.
import { marketingClientArabicShown } from "@payroll/contract";
import { describe, expect, it } from "vitest";
import type { AdsState } from "../src/ads-core";
import type { AdsPlatform, AdsPorts, AdsTotals } from "../src/ads-ports";
import { adsReportJobs, REPORT, type MonthReport } from "../src/ads-report";
import { ROI_RECORDS } from "../src/ads-roi";
import { plainProblems } from "../src/client-messages";
import { C, ORDER, rig, START } from "./ads-kit";

const KEY = `${C}/${ORDER}`;
const T = (spendAed: number, reach: number, clicks: number,
  results: number): AdsTotals => ({ spendAed, reach, clicks, results });
const month: Record<string, AdsTotals> = { meta: T(1480, 4200, 210, 12),
  tiktok: T(1390, 3000, 90, 5) };
const pp = (platform: AdsPlatform) => ({ platform, adAccountId: "a",
  dailyAed: 50, days: 30, totalAed: 1500 });
const LATE = "2027-01-02T05:00:00.000Z";
const BAD = new RegExp("brought|returned|paid for|paid back|proven|roi|"
  + "guarantee|because of|thanks to|fee|price|best|winning", "i");

/** 2026-12-10 at noon Gulf, plus `i` hours, as unix seconds. */
const when = (i = 0) => Date.parse("2026-12-10T08:00:00Z") / 1000 + i * 3600;
const ev = (i: number, o: Record<string, unknown> = {}) => ({
  name: "purchase", eventId: `evt-${String(i).padStart(4, "0")}`,
  time: when(i), url: "https://bakery.example/thanks", value: 40,
  currency: "AED", transactionId: `tx-${i}`, ...o });
const lead = (i: number) => ev(i, { name: "lead", value: undefined,
  currency: undefined, transactionId: undefined,
  eventId: `lead-${String(i).padStart(4, "0")}` });

async function seeded(records?: { events?: unknown[]; journeys?: unknown[] }) {
  const r = rig();
  await r.pay();
  const s = { step: "running", since: START, linked: [], asked: [],
    creatives: {}, reminded: [], seenActs: [], failures: {}, held: {},
    baseline: { meta: T(0, 1000, 40, 4), tiktok: T(0, 500, 10, 0) },
    plan: { id: "o1-plan1", monthlyAed: 3001, totalAed: 3000,
      startDate: "2026-12-02", platforms: [pp("meta"), pp("tiktok")] },
    money: { plan: "o1-plan1", totalAed: 3000, by: "Sara", at: START,
      how: "client-signed-in" },
    built: {}, launched: { meta: { at: START }, tiktok: { at: START } } };
  await r.records.put("ads-order", KEY, s as AdsState);
  if (records) await r.records.put(ROI_RECORDS, KEY, records);
  r.ports.run = { spend: async () => ({ spentAed: 0, results: 0 }),
    pause: async () => {}, totals: async (_c, _o, x) => month[x]! };
  const told = async () => (await r.msgs()).find((m) =>
    m.en.includes("first month"))!;
  return { ...r, told, jobs: (at = LATE) => adsReportJobs(r.e, r.ports as
    AdsPorts, C, at) };
}
const path = (...p: string[]) => ({ path: p, converted: true });
const lost = (...p: string[]) => ({ path: p, converted: false });

// 4me: the Arabic of these sentences is shown once the group `ads-roi`
// has its gate record; until then the client reads the English in its
// place (the rest of the report is another group's).
const arHas = (m: { en: string; ar: string }, phrase: string) => {
  if (marketingClientArabicShown("ads-roi")) expect(m.ar).toContain(phrase);
  else expect(m.ar).not.toContain(phrase);
};

describe("sales and enquiries in the month's report", () => {
  it("says not measurable yet when nothing was recorded, and how to fix it",
    async () => {
    const r = await seeded();
    await r.jobs();
    const m = await r.told();
    expect(m.en).toContain("not measurable yet");
    expect(m.en).toContain("you will record each sale and enquiry, and how "
      + "each customer heard of you, from 2027-01-03; we will read it after "
      + "four weeks");
    expect(m.en).not.toMatch(BAD);
    arHas(m, "غير قابلة للقياس بعد");
    expect(m.ar).toContain("2027-01-03");
    expect(plainProblems(m.en)).toEqual([]);
  });
  it("shows the records beside the platforms' figures, never added",
    async () => {
    const r = await seeded({ events: [ev(1), ev(2), ev(3, { value: 60 }),
      lead(4), lead(5)] });
    await r.jobs();
    const m = await r.told();
    expect(m.en).toContain("Your records show 3 purchases and 2 enquiries "
      + "between 2026-12-02 and 2026-12-31.");
    expect(m.en).toContain("recorded at AED 140 in all");
    expect(m.en).toContain("The platforms showed 17 results; your records "
      + "show 5. They count differently, so we do not add them.");
    expect(m.en).toContain("We cannot say how much of this came from the "
      + "ads.");
    expect(m.en).not.toMatch(BAD);
    expect(plainProblems(m.en)).toEqual([]);
    arHas(m, "لا نجمع بينهما");
    arHas(m, "لا نستطيع القول");
  });
  it("says too few results to tell from chance, in both languages",
    async () => {
    const r = await seeded({ events: [ev(1), lead(2)] });
    await r.jobs();
    const m = await r.told();
    expect(m.en).toContain("too few results to tell from chance");
    expect(m.en).toContain("look again after next month's figures");
    arHas(m, "النتائج قليلة جدًّا");
    const rep = (await r.records.get<MonthReport>(REPORT, KEY))!;
    expect(rep.roi).toMatchObject({ state: "few", purchases: 1,
      enquiries: 1 });
  });
  it("does not say too few from thirty results", async () => {
    const events = Array.from({ length: 30 }, (_, i) => ev(i + 1));
    const r = await seeded({ events });
    await r.jobs();
    expect((await r.told()).en).not.toContain("too few results");
    expect((await r.records.get<MonthReport>(REPORT, KEY))!.roi!.state)
      .toBe("enough");
  });
  it("leaves out invalid, outside or repeated records, and says so",
    async () => {
    const r = await seeded({ events: [ev(1), ev(1), ev(2, { transactionId:
      undefined }), ev(3, { time: Date.parse("2026-11-20T08:00:00Z") / 1000 }),
    ev(4, { eventId: "x" }), "junk", ev(5, { currency: "USD" })] });
    await r.jobs();
    const m = await r.told();
    expect(m.en).toContain("Your records show 2 purchases");
    expect(m.en).toContain("1 in another currency are left out");
    expect(m.en).toContain("5 records were left out: not valid, outside "
      + "this month or repeated.");
    expect(m.en).toContain("recorded at AED 40 in all");
  });
  it("shares credit between places as an estimate with a range", async () => {
    const paths = [
      ...Array.from({ length: 6 }, () => path("meta", "tiktok")),
      ...Array.from({ length: 4 }, () => path("tiktok")),
      path("walk-in"), lost("meta"), lost("tiktok", "meta")];
    const r = await seeded({ events: [ev(1), ev(2)], journeys: paths });
    await r.jobs();
    const m = await r.told();
    const rep = (await r.records.get<MonthReport>(REPORT, KEY))!.roi!;
    expect(rep.paths).toBe(11);
    const meta = rep.share.find((s) => s.place === "meta")!;
    const tik = rep.share.find((s) => s.place === "tiktok")!;
    expect(meta.low).toBeLessThan(meta.high);
    expect(meta.high).toBeLessThanOrEqual(100);
    expect(tik.high).toBeGreaterThan(meta.high);
    expect(rep.share.some((s) => s.place === "other")).toBe(true);
    expect(m.en).toMatch(/Our estimate of where your customers met you/);
    expect(m.en).toMatch(/shared by six common methods and shown as a range/);
    expect(m.en).toMatch(/Facebook and Instagram: about \d+% to \d+%/);
    expect(m.en).toContain("other places: about");
    expect(m.en).toContain("not what caused the sale or enquiry");
    arHas(m, "هذا تقديرنا");
    arHas(m, "لا ما تسبب");
    expect(m.en).not.toMatch(BAD);
  });
  it("shares no credit from fewer than ten recorded paths", async () => {
    const r = await seeded({ events: [ev(1)], journeys: [path("meta"),
      path("tiktok")] });
    await r.jobs();
    const m = await r.told();
    expect(m.en).toContain("too few recorded customer paths to share the "
      + "credit between places");
    expect(m.en).not.toContain("Our estimate");
    expect((await r.records.get<MonthReport>(REPORT, KEY))!.roi!.share)
      .toEqual([]);
  });
  it("keeps the report's own figures and wording, and tells once", async () => {
    const r = await seeded({ events: [ev(1)] });
    await r.jobs();
    await r.jobs("2027-01-04T05:00:00.000Z");
    const all = (await r.msgs()).filter((x) => x.en.includes("first month"));
    expect(all).toHaveLength(1);
    expect(all[0]!.en).toContain("4,200 people reached (before 1,000; up "
      + "320%)");
    expect(all[0]!.en).toContain("These are the figures each platform "
      + "reports. Your records show 1 purchase");
  });
  it("does not make up records the client never sent", async () => {
    const r = await seeded({ events: [], journeys: [] });
    await r.jobs();
    const rep = (await r.records.get<MonthReport>(REPORT, KEY))!.roi!;
    expect(rep).toMatchObject({ state: "none", purchases: 0,
      enquiries: 0, valueAed: null, share: [] });
  });
});
