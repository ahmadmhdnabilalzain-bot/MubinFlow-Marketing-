// LEDGER 4kg live proof of the ads report's cost and credit (4wz): the
// real monthly report job on a realistic UAE order (a Dubai bakery, three
// platforms), with recorded platform figures and the client's recorded
// sales, enquiries and customer paths. No live account. It asserts what
// the client reads; with W_ADS_ROI_PROOF=<file> it also writes the
// output there (docs/verification/w-ads-roi.txt).
import { writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { AdsState } from "../src/ads-core";
import type { AdsPlatform, AdsPorts, AdsTotals } from "../src/ads-ports";
import { adsReportJobs, REPORT, type MonthReport } from "../src/ads-report";
import { ROI_RECORDS } from "../src/ads-roi";
import { C, ORDER, rig, START } from "./ads-kit";

const KEY = `${C}/${ORDER}`, LATE = "2027-01-02T05:00:00.000Z";
const T = (spendAed: number, reach: number, clicks: number,
  results: number): AdsTotals => ({ spendAed, reach, clicks, results });
const month: Record<string, AdsTotals> = { meta: T(1480, 41200, 1210, 38),
  tiktok: T(990, 52000, 640, 9), google: T(530, 9100, 410, 0) };
const pp = (platform: AdsPlatform) => ({ platform, adAccountId: "a",
  dailyAed: 50, days: 30, totalAed: 1500 });
const when = (i: number) => Date.parse("2026-12-05T06:00:00Z") / 1000
  + i * 7200;
const sale = (i: number, value: number) => ({ name: "purchase",
  eventId: `sale-${String(i).padStart(4, "0")}`, time: when(i), value,
  url: "https://bakery.example/thanks", currency: "AED",
  transactionId: `tx-${i}` });
const ask = (i: number) => ({ name: "lead", value: 150, currency: "AED",
  eventId: `ask-${String(i).padStart(4, "0")}`, time: when(i),
  url: "https://bakery.example/catering" });
const won = (...p: string[]) => ({ path: p, converted: true });
const lost = (...p: string[]) => ({ path: p, converted: false });
const times = <T,>(n: number, f: (i: number) => T) =>
  Array.from({ length: n }, (_, i) => f(i));

async function run(records: { events: unknown[]; journeys: unknown[] }) {
  const r = rig();
  await r.pay();
  const s = { step: "running", since: START, linked: [], asked: [],
    creatives: {}, reminded: [], seenActs: [], failures: {}, held: {},
    baseline: { meta: T(0, 30000, 800, 20), tiktok: T(0, 20000, 300, 4),
      google: T(0, 5000, 200, 0) },
    plan: { id: "o1-plan1", monthlyAed: 3001, totalAed: 3000,
      startDate: "2026-12-02", platforms: ["meta", "tiktok", "google"]
        .map((x) => pp(x as AdsPlatform)) },
    money: { plan: "o1-plan1", totalAed: 3000, by: "Sara", at: START,
      how: "client-signed-in" }, built: {},
    launched: { meta: { at: START }, tiktok: { at: START },
      google: { at: START } } };
  await r.records.put("ads-order", KEY, s as AdsState);
  await r.records.put(ROI_RECORDS, KEY, records);
  r.ports.run = { spend: async () => ({ spentAed: 0, results: 0 }),
    pause: async () => {}, totals: async (_c, _o, x) => month[x]! };
  await adsReportJobs(r.e, r.ports as AdsPorts, C, LATE);
  const m = (await r.msgs()).find((x) => x.en.includes("first month"))!;
  const rep = (await r.records.get<MonthReport>(REPORT, KEY))!;
  return { m, rep };
}

const out: string[] = [
  "W-ADS-ROI live proof (LEDGER 4kg, 4wz), 2026-12-21",
  "The real monthly report job (adsReportJobs) on a Dubai bakery order,",
  "three platforms, month 2026-12-02 to 2026-12-31; platform figures and",
  "the client's records are recorded stand-ins; no live account.", ""];
const show = (title: string, m: { en: string; ar: string }) =>
  out.push(`== ${title}`, "EN: " + m.en, "AR: " + m.ar, "");

describe("W-ADS-ROI: the report's cost and credit, live", () => {
  it("shows cost, credit by two methods and value per dirham", async () => {
    const sales = times(30, (i) => sale(i + 1, 180 + (i % 5) * 40));
    const journeys = [
      ...times(14, () => won("meta")), ...times(8, () => won("meta",
        "tiktok")), ...times(5, () => won("tiktok")), ...times(3, () =>
        won("google", "meta")), won("walk-in"), won("email", "meta"),
      ...times(9, () => lost("tiktok")), ...times(6, () => lost("meta")),
      lost("google")];
    const { m, rep } = await run({ events: [...sales, ...times(6, (i) =>
      ask(i + 40))], journeys });
    show("1. sales, enquiries with values and 32 customer paths", m);
    const f = rep.roi!.platforms;
    expect(f.map((x) => x.platform)).toEqual(["meta", "tiktok", "google"]);
    expect(f[0]!.costPerResultAed).toBe(38.95);
    expect(f[1]!.costPerResultAed).toBe(110);
    expect(f[2]!.costPerResultAed).toBeNull();
    expect(f.every((x) => x.markov !== null && x.shapley !== null)).toBe(true);
    expect(f[0]!.returnPerAed!.low).toBeLessThanOrEqual(
      f[0]!.returnPerAed!.high);
    expect(m.en).toContain("AED 38.95 for each result");
    expect(m.en).toContain("AED 530 spent and no result shown");
    expect(m.en).toContain("by Markov and");
    expect(m.en).toContain("by Shapley");
    expect(m.en).toContain("for each dirham spent (our estimate)");
    expect(m.en).toContain("not what caused the sale or enquiry");
    expect(m.en).not.toMatch(/brought|returned|paid for|ROI/i);
    out.push("PARTS " + JSON.stringify(f), "");
  });
  it("says not recorded where the records give no value or paths",
    async () => {
    const { m, rep } = await run({ events: times(4, (i) => ask(i + 1)),
      journeys: [won("meta"), won("tiktok")] });
    show("2. enquiries only, no value, two customer paths", m);
    expect(m.en).toContain("AED 38.95 for each result");
    expect(m.en).toContain("Credit for each platform is not recorded");
    expect(rep.roi!.platforms.every((x) => x.returnPerAed === null)).toBe(true);
  });
  it("shows the cost alone when nothing is recorded", async () => {
    const { m } = await run({ events: [], journeys: [] });
    show("3. nothing recorded", m);
    expect(m.en).toContain("not measurable yet");
    expect(m.en).toContain("AED 110 for each result");
    expect(m.en).not.toContain("Markov");
  });
  it("writes the proof when asked", () => {
    const file = process.env.W_ADS_ROI_PROOF;
    if (file) writeFileSync(file, out.join("\n") + "\n");
    expect(out.length).toBeGreaterThan(8);
  });
});
