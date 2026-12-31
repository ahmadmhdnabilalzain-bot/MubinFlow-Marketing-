import { describe, expect, it } from "vitest";
import { spikeWordHits } from "../../src/marketing/spike-words";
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
