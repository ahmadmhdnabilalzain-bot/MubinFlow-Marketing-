import { describe, expect, it } from "vitest";
import { spikeWordHits } from "../../src/marketing/spike-words";
import { marketingPreflightClaims }
  from "../../src/marketing/preflight-claims";
import { marketingArabicNumerals }
  from "../../src/marketing/arabic-copy-numerals";
import { marketingUgcChatMessage } from "../../src/marketing/ugc-chat";
import { marketingPlanTriggers }
  from "../../src/marketing/plan-triggers";

const topics = (t: string) => spikeWordHits(t).map((h) => h.topic);

describe("Arabic crisis words with attached particles", () => {
  it.each([
    ["عندي التسمم من أكلكم", "safety-health"],
    ["ابني بالمستشفى بعد الأكل", "safety-health"],
    ["هذا والنصب بعينه", "finance"],
    ["ندعو للمقاطعة", "boycott"],
    ["سأشتكي للبلدية", "government"],
  ])("finds %s", (text, topic) => {
    expect(topics(text)).toContain(topic);
  });
  it("finds nothing in plain praise", () => {
    expect(topics("الأكل لذيذ والخدمة ممتازة")).toEqual([]);
  });
});

describe("Arabic figures in a claim", () => {
  it.each(["أكثر من ٥٠٠٠ عميل", "خبرة ١٥ سنة", "1000 طلب كل يوم"])(
    "holds %s with no evidence", (text) => {
      const r = marketingPreflightClaims({ text, today: "2026-12-20" });
      expect(r.ok && r.findings.map((f) => f.rule))
        .toContain("number-without-evidence");
    });
});

describe("a price after a currency code in Arabic copy", () => {
  it("is held to the digits asked for", () => {
    const f = marketingArabicNumerals("السعر AED 150 فقط", "arabic-indic");
    expect(f.map((x) => x.fix)).toEqual(["١٥٠"]);
    expect(marketingArabicNumerals("هاتف iPhone 15 الجديد",
      "arabic-indic")).toEqual([]);
  });
});

describe("the creator chat", () => {
  it.each(["2026-12-28", "28.12.2026", "28-12-2026", "٢٨-١٢-٢٠٢٦"])(
    "keeps the date %s the two agree on", (d) => {
      const m = marketingUgcChatMessage(`Shoot on ${d}?`);
      expect(m.hidden).toEqual([]);
      expect(m.text).toContain(d);
    });
  it.each(["050 123 4567", "٠٥٠١٢٣٤٥٦٧", "+971-50-123-4567",
    "۰۵۰۱۲۳۴۵۶۷"])("hides the number %s", (n) => {
    expect(marketingUgcChatMessage(`call ${n}`).hidden).toEqual(["phone"]);
  });
});

describe("campaigns named in Arabic", () => {
  const docs = (names: string[]) => [{ artifact: "paid-media-plan",
    version: 1, status: "released", period: "2026-12-01-31d",
    body: { structure: { campaigns: names.map((name) => ({ name })) } } }];
  const keys = (names: string[]) => [...new Set(
    marketingPlanTriggers(docs(names)).map((t) => t.key))];
  it("gives each one its own documents", () => {
    const got = keys(["حملة رمضان", "حملة العيد", "رمضان 2027",
      "العيد 2027"]);
    expect(got).toHaveLength(4);
    for (const k of got) expect(k).toMatch(/^[a-z0-9][a-z0-9-]{0,59}$/);
  });
  it("keeps the key of a Latin name as it was", () => {
    expect(keys(["Winter Sale 2027"])).toEqual(["winter-sale-2027"]);
  });
});
