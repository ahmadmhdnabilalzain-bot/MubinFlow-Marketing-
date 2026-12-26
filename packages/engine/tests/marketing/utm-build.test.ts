import { describe, expect, it } from "vitest";
import {
  marketingBuildUtm, marketingCheckUtm,
} from "../../src/marketing/utm-build";
import { marketingCheckName } from "../../src/marketing/utm-names";

const base = { url: "https://rimalroastery.example/collections/gifts",
  campaign: "rim_uae_sal_meta_eid-gifting_202703", placement: "feed",
  variant: "v2" };
const built = (o: object) => {
  const r = marketingBuildUtm({ ...base, ...o });
  if (!r.ok) throw new Error(r.message);
  return r;
};

// The pack's Meta example: source facebook, medium paid-social, the
// campaign as named, content the ad's name.
describe("utm builder", () => {
  it("tags a Meta link as the pack's example does", () => {
    const r = built({ ad: "c0142_vid_proof_shop_v2" });
    expect(r.params).toEqual({ utm_source: "facebook",
      utm_medium: "paid-social",
      utm_campaign: "rim_uae_sal_meta_eid-gifting_202703",
      utm_content: "c0142_vid_proof_shop_v2" });
    expect(r.url).toBe("https://rimalroastery.example/collections/gifts"
      + "?utm_source=facebook&utm_medium=paid-social"
      + "&utm_campaign=rim_uae_sal_meta_eid-gifting_202703"
      + "&utm_content=c0142_vid_proof_shop_v2");
  });
  it("builds content from placement and variant with no ad name", () => {
    expect(built({}).params.utm_content).toBe("feed_v2");
  });
  it("lets a Meta link name instagram as its source", () => {
    expect(built({ source: "instagram" }).params.utm_source)
      .toBe("instagram");
  });
  it("tags TikTok and YouTube as paid-video, not paid-social", () => {
    const t = built({ campaign: "rim_uae_awr_tt_eid-gifting_202703" });
    expect(t.params).toMatchObject({ utm_source: "tiktok",
      utm_medium: "paid-video" });
    expect(built({ campaign: "rim_uae_awr_yt_eid-gifting_202703" })
      .params.utm_source).toBe("youtube");
  });
  it("tags a Google link with a term, and refuses a term elsewhere", () => {
    const g = built({ url: "https://daleelhome.example/ac-repair",
      campaign: "dal_auh_sal_goog_ac-service_always", placement: "search",
      term: "ac-repair-abu-dhabi" });
    expect(g.params).toMatchObject({ utm_source: "google",
      utm_medium: "cpc", utm_term: "ac-repair-abu-dhabi" });
    expect(marketingBuildUtm({ ...base, term: "shoes" }))
      .toMatchObject({ ok: false });
  });
  it("tags an unpaid link as social and adds a campaign id", () => {
    const r = built({ kind: "organic", id: "123456" });
    expect(r.params).toMatchObject({ utm_medium: "social",
      utm_id: "123456" });
  });
  it("tags no email or sms link: we send neither", () => {
    for (const channel of ["email", "sms"]) {
      expect(marketingBuildUtm({ ...base, source: "newsletter",
        campaign: `rim_uae_ret_${channel}_welcome_always` }))
        .toMatchObject({ ok: false });
    }
  });
  it("keeps the link's own query and fragment", () => {
    const r = built({ url: "https://a.example/p?size=m#top" });
    expect(r.url.startsWith("https://a.example/p?size=m&utm_source="))
      .toBe(true);
    expect(r.url.endsWith("#top")).toBe(true);
  });
  it("refuses organic search, which is never tagged", () => {
    expect(marketingBuildUtm({ ...base,
      campaign: "rim_uae_trf_seo_guides_always" })).toMatchObject({
      ok: false });
  });
  it("refuses a campaign name that breaks the naming rule", () => {
    const r = marketingBuildUtm({ ...base, campaign: "Eid Sale" });
    expect(r).toMatchObject({ ok: false });
    if (!r.ok) expect(r.message).toMatch(/naming rule/);
  });
  it("refuses a tagged link, personal data, a bad variant or scheme", () => {
    for (const bad of [{ url: "https://a.example/?utm_source=x" },
      { url: "https://a.example/?email=a@b.com" },
      { url: "https://a.example/?phone=0501234567" },
      { variant: "2" }, { placement: "wall" },
      { url: "ftp://a.example/" }, { url: "not a url" },
      { source: "Facebook" }, { extra: 1 }]) {
      expect(marketingBuildUtm({ ...base, ...bad }).ok).toBe(false);
    }
  });
});

describe("utm check", () => {
  it("passes a clean tagged link", () => {
    const c = marketingCheckUtm("https://a.example/?utm_source=google"
      + "&utm_medium=cpc&utm_campaign=x_y");
    expect(c).toMatchObject({ tagged: true, faults: [] });
  });
  it("names a missing minimum parameter", () => {
    const c = marketingCheckUtm("https://a.example/?utm_source=google");
    expect(c.faults.map((f) => `${f.param}:${f.code}`)).toEqual([
      "utm_medium:missing", "utm_campaign:missing"]);
  });
  it("names case, space, non-ASCII and personal data", () => {
    const c = marketingCheckUtm("https://a.example/?utm_source=Google"
      + "&utm_medium=cp%20c&utm_campaign=%D8%B9%D9%8A%D8%AF"
      + "&utm_content=a%40b.com");
    const f = c.faults.map((x) => `${x.param}:${x.code}`);
    expect(f).toContain("utm_source:case");
    expect(f).toContain("utm_medium:not-plain");
    expect(f).toContain("utm_campaign:not-plain");
    expect(f).toContain("utm_content:personal");
  });
  it("calls an untagged link untagged, not faulty", () => {
    expect(marketingCheckUtm("https://a.example/?q=1")).toMatchObject({
      tagged: false, faults: [] });
  });
  it("still reads a stored email or sms link and its old name", () => {
    for (const channel of ["email", "sms"]) {
      const campaign = `rim_uae_ret_${channel}_welcome_always`;
      const c = marketingCheckUtm("https://a.example/?utm_source=news"
        + `&utm_medium=${channel}&utm_campaign=${campaign}`);
      expect(c).toMatchObject({ tagged: true, faults: [],
        params: { utm_medium: channel } });
      expect(marketingCheckName("campaign", campaign)).toMatchObject({
        ok: false, fields: { channel } });
    }
  });
  it("reports an unreadable link", () => {
    expect(marketingCheckUtm("::")).toMatchObject({ tagged: false });
  });
});
