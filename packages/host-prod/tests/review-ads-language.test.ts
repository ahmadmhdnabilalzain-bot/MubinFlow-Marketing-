// Review of 5bf: what is sent to a platform holds every language the
// client chose and no empty one.
import type { MarketingAdsForm } from "@payroll/contract";
import { describe, expect, it } from "vitest";
import { creativesFrom } from "../src/ads-maker";
import { destinationOf } from "../src/ads-doors";
import { bodyOf } from "../src/ads-zernio-port";

const EN = "Fresh bread, baked at dawn in Dubai every single day";
const AR = "خبز طازج يُخبز كل فجر في دبي لكم ولعائلاتكم كل يوم";
const form = (languages: string[]) => ({ languages,
  goal: "enquiries", destination: { kind: "instant-form",
    pageId: "100200300", formId: "400500600",
    link: "https://bakery.example/enquire" } }) as unknown as
  MarketingAdsForm;
const ad = (platform: "meta" | "tiktok", en: string, ar: string) =>
  ({ id: `cr-${platform}`, platform, text: { en, ar } });

describe("words sent to a platform", () => {
  it("never drop a chosen language when the two are long", () => {
    const both = form(["english", "modern-standard-arabic"]);
    const body = bodyOf(ad("tiktok", EN, AR), both);
    expect(body).toContain(EN);
    expect(body).toContain(AR);
  });
  it("make an instant form in Arabic when Arabic alone is chosen",
    () => {
      const made = destinationOf(form(["modern-standard-arabic"]),
        [ad("meta", "", AR)], { "cr-meta": "c".repeat(32) });
      expect(made).toMatchObject({ ok: true, destination: {
        copy: { "cr-meta": { message: AR } } } });
    });
  it("put both languages in an instant form", () => {
    const made = destinationOf(form(["english",
      "modern-standard-arabic"]), [ad("meta", EN, AR)],
      { "cr-meta": "c".repeat(32) });
    expect(made).toMatchObject({ destination: { copy: {
      "cr-meta": { message: `${EN}\n${AR}` } } } });
  });
  it("are refused while writing when both will not fit", () => {
    const read = (platform: string, en: string, ar: string) =>
      creativesFrom(JSON.stringify({ ads: [{ platform, en, ar }] }),
        { platforms: [{ platform }] } as never, [], ["en", "ar"]);
    expect(read("x", EN.repeat(3), AR.repeat(3))).toMatchObject({
      ok: false, why: expect.stringContaining("two languages") });
    // TikTok: each language is its own ad, so each has the whole room
    expect(read("tiktok", EN, AR)).toMatchObject({ ok: true });
    expect(read("tiktok", EN.repeat(2), AR)).toMatchObject({ ok: false });
  });
});
