// Every goal of the ads form on every platform: the writer either makes
// the ad or does not, and the form takes the pair or refuses it before
// payment, in words a client reads. No goal is turned into another.
import {
  ADS_GOALS, ADS_PLATFORMS, parseMarketingAdsForm,
  type MarketingAdsForm,
} from "@payroll/contract";
import { describe, expect, it } from "vitest";
import { adsFormGate } from "../src/ads-checkout";
import { youtubeParts } from "../src/ads-youtube-parts";
import { partsOf } from "../src/ads-zernio-parts";
import type { ZernioPortDeps } from "../src/ads-zernio-port";
import { googlePlan } from "../src/google-ads-port";
import { pgKeyValue } from "../src/kv";
import { CLIENT, freshDb, host } from "./kit";

type Goal = typeof ADS_GOALS[number];
type Platform = typeof ADS_PLATFORMS[number];
const FOLLOW: Platform[] = ["meta", "tiktok", "snapchat", "linkedin", "x"];
/** The platforms that can run each goal; every other pair is refused. */
const CAN: Record<Goal, Platform[]> = {
  enquiries: ["meta", "google"], bookings: ["meta", "google"],
  sales: ["google"], installs: [],
  followers: FOLLOW, visits: [...FOLLOW, "reddit", "google", "youtube"],
  // YouTube bids for clicks only, so it is not sold for awareness
  awareness: [...FOLLOW, "reddit", "google"] };
const PAIRS = ADS_GOALS.flatMap((g) => ADS_PLATFORMS.map((p) =>
  [g, p] as const));
const FORM_DESTINATION = { kind: "instant-form", pageId: "100200300",
  formId: "400500600", link: "https://bakery.example/enquire" } as const;

const fields = (goal: Goal, platforms: Platform[]) => ({
  platforms: platforms.map((platform) => ({ platform, adAccount: null })),
  goal, emirates: ["dubai"], languages: ["english"],
  monthlyAdBudgetAed: 6000, tier: null, accounts: {
    "snapchat-profile": "0f8fad5b-d9cb-469f-a165-70867728950e",
    "linkedin-page": "107655573", "linkedin-admin": "yes",
    "reddit-pixel": "yes", "reddit-profile": "yes", "meta-page": "yes",
    "tiktok-identity": "yes", "x-payment": "yes",
    "youtube-film": "https://youtu.be/dQw4w9WgXcQ",
    "youtube-own": "yes",
    "youtube-site": "https://bakery.example/" },
  ...(goal === "enquiries" || goal === "bookings"
    ? { destination: FORM_DESTINATION } : {}) });

const record = (goal: Goal, p: Platform): MarketingAdsForm => ({
  order: "o-1", client: CLIENT, savedAt: "2026-12-25T00:00:00Z",
  platforms: [{ platform: p, adAccount: null }], goal,
  emirates: ["dubai"], languages: ["english"],
  adBudget: { monthlyAed: 6000, paidTo: "platforms" },
  package: { tier: null, price: null },
  destination: FORM_DESTINATION,
  accounts: { "youtube-film": "https://youtu.be/dQw4w9WgXcQ",
    "youtube-own": "yes",
    "youtube-site": "https://bakery.example/" } });

const deps = { business: async () => ({ name: "Demo Bakery",
  site: "https://bakery.example" }),
address: async () => "https://files.example/a",
shape: async () => ({ width: 1080, height: 1920, bytes: 1 }) } as
unknown as
ZernioPortDeps;

/** Whether the platform's writer makes an ad for this goal. */
async function made(goal: Goal, p: Platform): Promise<boolean> {
  const form = record(goal, p);
  if (p === "google") {
    const s = { v: 1 as const, refresh: "r", customer: "1",
      accounts: [{ id: "1", currency: "AED",
        timeZone: "Asia/Dubai" }] } as never;
    return googlePlan(s, form, "o-1", { platform: "google",
      adAccountId: "1", dailyAed: 50, days: 6, totalAed: 300 },
    "2026-12-26", { keywords: ["bakery"], headlines: ["Bread"],
      descriptions: ["Fresh"] } as never, "https://bakery.example").ok;
  }
  const media = { file: "f", kind: p === "tiktok" ? "video" as const
    : "image" as const };
  const build = p === "youtube"
    ? (d: ZernioPortDeps, c: string, _o: string,
      fm: MarketingAdsForm, ad: object) => youtubeParts(d, c, fm, { ...ad,
        film: "https://youtu.be/dQw4w9WgXcQ" } as never, {
        platform: "youtube", adAccountId: "a", dailyAed: 19, days: 30,
        totalAed: 570, bid: { aed: 1, why: "w" } })
    : partsOf;
  const parts = await build(deps, CLIENT, "o-1", form, { id: "c",
    platform: p, text: { en: "Fresh bread", ar: "" }, media } as never);
  return !!parts.parts;
}

describe("goal by platform", () => {
  it.each(PAIRS)("%s on %s: writer and form agree", async (goal, p) => {
    const can = CAN[goal].includes(p);
    expect(await made(goal, p)).toBe(can);
    expect(parseMarketingAdsForm(fields(goal, [p])).ok).toBe(can);
  });

  it("names the platform and the goal it cannot run", () => {
    const r = parseMarketingAdsForm(fields("sales", ["tiktok", "meta"]));
    expect(r).toMatchObject({ ok: false, why: expect.stringContaining(
      "TikTok, Facebook and Instagram cannot run ads for Sales") });
    expect(parseMarketingAdsForm(fields("installs", ["google"])))
      .toMatchObject({ ok: false, why: expect.stringContaining(
        "no platform can run ads for App installs yet") });
  });

  it("takes no money for a saved pair that cannot run", async () => {
    const h = await host(await freshDb());
    await pgKeyValue(h.db, "ads-form", h.time.iso).put("o-1",
      JSON.stringify(record("followers", "reddit")));
    const why = await adsFormGate(h).readyToPay(CLIENT,
      { id: "o-1", service: "paid-social" });
    expect(why).toContain("Reddit cannot run ads for Followers");
  });
});
