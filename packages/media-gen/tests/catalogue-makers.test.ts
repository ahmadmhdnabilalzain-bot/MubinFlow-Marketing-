import { describe, expect, it } from "vitest";
import { CATALOGUE, CATALOGUE_EXCLUDED, catalogueRow, FLUX_VIDEO_SIZES }
  from "../src/catalogue-data";
import { MAKER_PRICES } from "../src/prices-hf-new";
import { HF_MODELS } from "../src/hf-catalogue";

describe("round 11 maker corrections", () => {
  it("offers no 2.39:1 anywhere", () => {
    for (const r of CATALOGUE) expect(r.ratios).not.toContain("2.39:1");
    for (const m of HF_MODELS)
      expect(m.ratios ?? []).not.toContain("2.39:1");
    expect(FLUX_VIDEO_SIZES.ratios).not.toContain("2.39:1");
  });
  it("gives Kling 4.0 its ratios, references and prompt caps", () => {
    const k = catalogueRow("kling4_0")!;
    expect(k.ratios).toContain("adaptive");
    expect(k.ratios).toContain("21:9");
    expect(k.refs).toEqual({ pics: 10, videos: 5, voices: 3 });
    expect(k.promptChars).toEqual({ english: 26_000, other: 11_000 });
  });
  it("gives MiniMax H3 nine pictures, three films, three sounds", () => {
    const m = catalogueRow("minimax_h3")!;
    expect(m.refs).toEqual({ pics: 9, videos: 3, audios: 3 });
    expect(m.ratios).not.toContain("auto");
    expect(m.note).toContain("real ratio");
  });
  it("keeps the cheap MiniMax tiers out of the offer", () => {
    for (const t of ["lite", "highspeed", "max_turbo", "nc"]) {
      expect(CATALOGUE_EXCLUDED[`minimax_h3_${t}`]).toContain("4db");
      expect(catalogueRow(`minimax_h3_${t}`)).toBeUndefined();
    }
  });
  it("prices Happy Wan by size at the maker's rate", () => {
    const g = (k: string) => MAKER_PRICES[k]!.micros;
    expect([g("alibaba/happy-wan/480p"), g("alibaba/happy-wan/720p"),
      g("alibaba/happy-wan/1080p")]).toEqual([50_000, 100_000, 200_000]);
    expect([g("alibaba/happy-wan-prime/480p"),
      g("alibaba/happy-wan-prime/720p"),
      g("alibaba/happy-wan-prime/1080p")]).toEqual(
      [68_000, 140_000, 280_000]);
    expect(MAKER_PRICES["alibaba/happy-wan/720p"]!.note)
      .toContain("not Higgsfield's rate");
  });
  it("prices Highspeed at 0.06 at 768P, not 0.04", () => {
    expect(MAKER_PRICES["minimax/MiniMax-H3-Highspeed/768p"]!.micros)
      .toBe(60_000);
  });
  it("says Veo 3.1 is off the Gemini API", () => {
    expect(catalogueRow("veo3_1")!.note).toContain("Gemini API");
  });
  it("states FLUX video sizes as multiples of 32", () => {
    expect(FLUX_VIDEO_SIZES.tiers).toEqual(["hd", "fhd", "qhd", "uhd"]);
    expect(FLUX_VIDEO_SIZES.frame16x9.fhd).toBe("1920x1088");
    expect(1088 % 32).toBe(0);
    expect(catalogueRow("flux_3_video")).toBeUndefined();
  });
  it("keeps the Happy Wan refusal", () => {
    const h = HF_MODELS.find((m) => m.id === "alibaba/happy-wan/text-to-video");
    expect(h?.needs?.length).toBeGreaterThan(0);
  });
});
