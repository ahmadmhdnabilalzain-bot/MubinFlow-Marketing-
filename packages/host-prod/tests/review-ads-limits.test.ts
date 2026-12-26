// REVIEW: words over a platform's own length are never sent, also when
// the client chose one language only (TikTok's ad text holds 100).
import { describe, expect, it } from "vitest";
import { partsOf } from "../src/ads-zernio-parts";
import { creativesFrom } from "../src/ads-maker";

const long = "a".repeat(101);
const d = { business: async () => ({ name: "Demo Bakery",
  site: "https://bakery.example/" }),
address: async () => "https://files.example/f" } as never;
const form = (languages: string[]) => ({ goal: "visits",
  languages }) as never;
const ad = (en: string, ar: string) => ({ id: "cr", platform: "tiktok",
  text: { en, ar }, media: { kind: "video", file: "a/o.mp4" } }) as never;

describe("TikTok with one language", () => {
  it.each([["english", long, ""], ["emirati-arabic", "", long]])(
    "%s: over 100 characters is held, not sent", async (lang, en, ar) => {
      const out = await partsOf(d, "demo-bakery", "o1", form([lang]),
        ad(en, ar));
      expect(out).toMatchObject({ mend: "long" });
      expect(out.parts).toBeUndefined();
    });
  it("the maker refuses it before the client sees it", () => {
    const plan = { platforms: [{ platform: "tiktok" }] } as never;
    const made = creativesFrom(JSON.stringify({ ads: [{
      platform: "tiktok", en: long, ar: "" }] }), plan, [], ["en"]);
    expect(made).toMatchObject({ ok: false });
  });
});
