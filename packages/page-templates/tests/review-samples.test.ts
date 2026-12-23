// Sample words must read as samples: no invented rating, endorsement or
// performance figure, and no name a real business may carry.
import { describe, expect, it } from "vitest";
import { MARKETING_SAMPLES, MARKETING_TEMPLATES,
  marketingTemplateRender } from "../src/index";

const all = Object.entries(MARKETING_SAMPLES).flatMap(([k, v]) =>
  (["en", "ar"] as const).map((l) => [`${k} ${l}`, l, v[l]] as const));

describe("review-samples", () => {
  it.each(all)("%s is marked as an example", (_, lang, t) => {
    const mark = lang === "en" ? /example|sample/i : /مثال|توضيحي/;
    expect(t.brand).toMatch(mark);
    expect(t.proof).toMatch(mark);
    for (const q of t.quotes) expect(q.role).toMatch(mark);
    for (const s of t.stats) expect(s.label).toMatch(mark);
  });
  it.each(all)("%s claims no rating, review or insurer", (_, __, t) => {
    const words = JSON.stringify(t);
    expect(words).not.toMatch(/rated |reviews|verified|insurers directly/i);
    expect(words).not.toMatch(/تقييم|موثق[ةي]? |مشتر(ي|ية) موثق|نحاسب/);
    expect(words).not.toMatch(/UAE region|منطقة الإمارات/);
  });
  it("draws no star rating nobody gave", () => {
    for (const d of MARKETING_TEMPLATES) {
      const { body } = marketingTemplateRender(d.id, { preview: true });
      expect(body, d.id).not.toMatch(/★|5 \/ 5/);
    }
  });
});
