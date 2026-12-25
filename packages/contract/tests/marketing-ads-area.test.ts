// Ads reach the whole UAE on every platform: no area is sold, asked or
// promised.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ADS_EMIRATES, ADS_UAE_ONLY, parseMarketingAdsForm,
  marketingAdsFormFields } from "../src";

const posted = (emirate: string[]) => {
  const f: Record<string, string[]> = { platform: ["tiktok"],
    goal: ["visits"], language: ["english"], budget: ["6000"],
    "tiktok-identity": ["yes"], emirate };
  return parseMarketingAdsForm(marketingAdsFormFields({
    get: (k) => f[k]?.[0] ?? null, getAll: (k) => f[k] ?? [] }));
};

describe("no area in the targeting", () => {
  it("says it plainly", () => {
    expect(ADS_UAE_ONLY).toBe("Our ads reach the whole UAE on every "
      + "platform, not one emirate or area.");
  });
  it("is the whole UAE when the form names none", () => {
    expect(posted([])).toMatchObject({ ok: true,
      input: { emirates: [...ADS_EMIRATES] } });
  });
  it("refuses an emirate with that sentence", () => {
    expect(posted(["dubai"])).toMatchObject({ ok: false,
      why: expect.stringContaining(ADS_UAE_ONLY) });
  });
  it("is what the chat says where it asks who buys", () => {
    const set = readFileSync(new URL("../../../org/intake/paid-social.json",
      import.meta.url), "utf8");
    const asked = (JSON.parse(set) as { stages: { questions: { id: string;
      en?: string[] }[] }[] }).stages.flatMap((s) => s.questions);
    const q = asked.find((x) => x.id === "audience")!.en!.join(" ");
    expect(q).toContain(ADS_UAE_ONLY);
    expect(q).not.toContain("which emirates");
  });
});
