import { describe, expect, it } from "vitest";
import { marketingClientLine, marketingClientLineHeld }
  from "@payroll/contract";
import { queuedMessages } from "../src/client-messages";
import { roiReport } from "../src/social-report-roi";
import { piece, rig } from "./schedule-kit";

const SIGNED = { how: "client-signed-in" as const,
  at: "2026-12-20T09:00:00Z", fingerprint: "f1" };
const G = { from: "2026-12-01", to: "2026-12-30" };
const T = { posts: 12, reach: 900, impressions: 0, engagements: 40,
  clicks: 7, followers: 10 };
const D = { posts: null, reach: 50, impressions: null, engagements: null,
  clicks: null, followers: null };
const MONEY = /revenue|sales?\b|profit|\bROI\b|AED|return on|earned you/i;
const AR_MONEY = /إيراد|مبيعات|أرباح|عائد/;
const HELD = marketingClientLine("social-report-roi.enquiriesNone").en;

describe("the report sets measurable figures beside what we posted", () => {
  const w = roiReport(G, T, D);
  it("shows what we posted, the platform figures", () => {
    expect(w.en).toContain("What we posted: 12 posts");
    expect(w.en).toContain("reach changed by 50 per cent");
    expect(w.en).toContain("7 link clicks");
    expect(w.ar).toContain("عدد المنشورات 12");
    expect(w.ar).toContain("50 بالمئة");
  });
  it("makes no claim of revenue or of cause", () => {
    expect(w.en).not.toMatch(MONEY);
    expect(w.ar).not.toMatch(AR_MONEY);
    expect(w.en).toContain("cannot show that a post caused an enquiry");
    expect(w.ar).toContain("لا تثبت");
  });
  it("keeps the Arabic free of English words, save the held line", () => {
    expect(w.ar).toContain(HELD);
    expect(w.ar.replace(HELD, "")).not.toMatch(/[A-Za-z]{2,}/);
  });
});

describe("what cannot be known yet is said plainly", () => {
  it("enquiries are not measurable and nothing asks for a number", () => {
    const w = roiReport(G, T, D);
    expect(w.en).toContain("Enquiries: not measurable yet");
    // this line changed after the gate run: held, so English (4wa)
    expect(marketingClientLineHeld("social-report-roi.enquiriesNone"))
      .toBe(true);
    expect(w.ar).toContain(HELD);
    expect(w.en).not.toMatch(/\b0 enquiries|tell us|send us/);
  });
  it("no platform figure is not measurable yet, never zero reach", () => {
    const w = roiReport(G, { ...T, reach: 0 }, D);
    expect(w.en).toContain("reach: not measurable yet");
    expect(w.ar).toContain("الوصول: لا يمكن قياسه بعد");
    expect(w.en).not.toContain("reach 0");
  });
  it("nothing posted makes clicks not measurable yet", () => {
    const w = roiReport(G, { ...T, posts: 0, clicks: 0 }, D);
    expect(w.en).toContain("link clicks: not measurable yet");
  });
  it("no clicks recorded is said as recorded, not as a result", () => {
    const w = roiReport(G, { ...T, clicks: 0 }, D);
    expect(w.en).toContain("the platforms recorded none");
  });
  it("one is said in the singular", () => {
    const w = roiReport(G, { ...T, posts: 1, clicks: 1, engagements: 1 }, D);
    expect(w.en).toContain("1 post.");
    expect(w.en).toContain("1 link click.");
  });
  it("no earlier period is said, no percentage is invented", () => {
    const w = roiReport(G, T, { ...D, reach: null }, {});
    expect(w.en).toContain("no earlier period to compare with");
    expect(w.ar).toContain("لا توجد مدة سابقة للمقارنة");
    expect(w.en).not.toContain("per cent");
  });
});

describe("the order's report uses it, once, through the jobs table", () => {
  const find = async (r: ReturnType<typeof rig>) =>
    (await queuedMessages(r.records)).filter((m) =>
      m.key.includes("/report/"));
  it("says enquiries are not measurable yet and asks for none", async () => {
    const r = rig({ pieces: [piece({ approval: SIGNED })] });
    r.fake.totals.set("2026-11-01", { ...T, reach: 600, clicks: 0 });
    await r.tick("2026-12-21T06:00:00Z");
    r.fake.totals.set("2026-12-01", T);
    await r.tick("2027-01-03T06:00:00Z");
    await r.tick("2027-01-04T06:00:00Z");
    const m = await find(r);
    expect(m).toHaveLength(1);
    expect(m[0]!.en).toContain("Enquiries: not measurable yet");
  });
});
