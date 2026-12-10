import { describe, expect, it } from "vitest";
import {
  marketingCheckName, marketingNameClashes, marketingNameMatchesUtm,
} from "../../src/marketing/utm-names";

const faults = (k: Parameters<typeof marketingCheckName>[0], n: string,
  clients?: string[]) =>
  marketingCheckName(k, n, clients ? { clients } : {}).faults
    .map((f) => `${f.field}:${f.code}`);

// The pack's own examples are the worked cases: each has six fields
// (client, market, objective, channel, theme, start), split on the
// underscore.
describe("campaign names", () => {
  it("passes the pack's examples and splits their fields", () => {
    for (const n of ["sah_dxb_lgn_meta_laser-hair_202701",
      "dal_auh_sal_goog_ac-service_always",
      "rim_uae_sal_meta_eid-gifting_202703",
      "thw_uae_lgn_li_vat-filing_202701"]) {
      expect(marketingCheckName("campaign", n).ok).toBe(true);
    }
    const c = marketingCheckName("campaign",
      "rim_uae_sal_meta_eid-gifting_202703");
    expect(c.fields).toEqual({ client: "rim", market: "uae",
      objective: "sal", channel: "meta", theme: "eid-gifting",
      start: "202703" });
  });
  it("names the field of each fault", () => {
    expect(faults("campaign", "rim_uae_xxx_meta_eid-gifting_202703"))
      .toEqual(["objective:bad-field"]);
    expect(faults("campaign", "rim_usa_sal_meta_eid-gifting_202703"))
      .toEqual(["market:bad-field"]);
    expect(faults("campaign", "rim_uae_sal_fb_eid-gifting_202703"))
      .toEqual(["channel:bad-field"]);
    expect(faults("campaign", "rim_uae_sal_meta_eid-gifting_202713"))
      .toEqual(["start:bad-field"]);
    expect(faults("campaign", "rim_uae_sal_meta_a-b-c-d_202703"))
      .toEqual(["theme:bad-field"]);
  });
  it("names whole-name faults: case, space, Arabic, field count", () => {
    expect(faults("campaign", "Rim_uae_sal_meta_eid-gifting_202703"))
      .toContain("name:not-lowercase");
    expect(faults("campaign", "rim uae sal meta eid_202703"))
      .toContain("name:has-space");
    expect(faults("campaign", "rim_uae_sal_meta_عيد_202703"))
      .toContain("name:not-ascii");
    expect(faults("campaign", "rim_uae_sal_meta_eid-gifting"))
      .toEqual(["name:wrong-field-count"]);
  });
  it("warns, without failing, over 60 characters", () => {
    // "rim_uae_sal_meta_" is 17 characters and "_202703" is 7, so a
    // theme of 36 makes 60 and one of 37 makes 61.
    const at = (n: number) => marketingCheckName("campaign",
      "rim_uae_sal_meta_" + "a".repeat(n) + "_202703");
    expect(at(36).faults).toEqual([]);
    const w = at(37);
    expect(w.faults.map((f) => f.code)).toEqual(["too-long"]);
    expect(w.ok).toBe(true);
  });
  it("reads a client against the list when one is held", () => {
    expect(faults("campaign", "zzz_uae_sal_meta_eid_202703", ["rim",
      "sah"])).toEqual(["client:bad-field"]);
    expect(faults("campaign", "rim_uae_sal_meta_eid_202703", ["rim"]))
      .toEqual([]);
    expect(faults("campaign", "r_uae_sal_meta_eid_202703"))
      .toEqual(["client:bad-field"]);
  });
});

describe("other names", () => {
  it("reads the ad set example", () => {
    expect(marketingCheckName("adset", "rmk30_reels_ar_uae").ok).toBe(true);
    expect(faults("adset", "rmk30_reel_ar_uae")).toEqual([
      "placement:bad-field"]);
    expect(faults("adset", "weird_reels_ar_uae")).toEqual([
      "audience:bad-field"]);
  });
  it("reads the ad example", () => {
    const ok = marketingCheckName("ad", "c0142_vid_proof_book_v2");
    expect(ok.ok).toBe(true);
    expect(faults("ad", "c142_vid_proof_book_v2")).toEqual([
      "creative:bad-field"]);
    expect(faults("ad", "c0142_vid_proof_buy_v2")).toEqual([
      "cta:bad-field"]);
    expect(faults("ad", "c0142_vid_proof_book_2")).toEqual([
      "version:bad-field"]);
  });
  it("reads the creative file examples", () => {
    for (const n of ["rim_c0142_vid_9x16_ar_v2", "rim_c0150_car02_4x5_en_v1",
      "rim_c0151_img_300x250_en_v1", "thw_c0310_doc_a4_en_v1"]) {
      expect(marketingCheckName("creative", n).ok).toBe(true);
    }
    expect(faults("creative", "rim_c0142_mov_9x16_ar_v2")).toEqual([
      "format:bad-field"]);
  });
  it("reads the email examples", () => {
    expect(marketingCheckName("email", "rim_flow_welcome_e2_ar").ok)
      .toBe(true);
    expect(marketingCheckName("email", "rim_camp_eid-gift_20270305_en").ok)
      .toBe(true);
    expect(faults("email", "rim_blast_welcome_e2_ar")).toEqual([
      "type:bad-field"]);
  });
});

describe("clashes", () => {
  it("finds repeats and near repeats, never the first sighting", () => {
    const names = ["eid-sale", "Eid Sale!", "eid_sale", "eid-sale",
      "ramadan"];
    expect(marketingNameClashes(names)).toEqual([
      { name: "Eid Sale!", clashesWith: "eid-sale", same: false },
      { name: "eid_sale", clashesWith: "eid-sale", same: false },
      { name: "eid-sale", clashesWith: "eid-sale", same: true }]);
    expect(marketingNameClashes(["a", "b"])).toEqual([]);
  });
  it("holds the campaign name equal to the utm_campaign value", () => {
    expect(marketingNameMatchesUtm("a_b", "a_b")).toBe(true);
    expect(marketingNameMatchesUtm("a_b", "A_b")).toBe(false);
  });
});
