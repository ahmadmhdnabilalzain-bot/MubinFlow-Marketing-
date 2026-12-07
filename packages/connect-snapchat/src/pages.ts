// What was read of Snapchat's own pages, as data: addresses and the
// date read, and what each page showed. Where a page was silent the
// connector says "not found"; it does not fill the gap.
import type { MarketingCapability } from "@payroll/contract";

export const READ_ON = "2026-12-07";
const PP = "https://developers.snap.com/api/marketing-api/"
  + "Public-Profile-API/";
export const PAGE = {
  intro: `${PP}Introduction`, start: `${PP}GetStarted`,
  profiles: `${PP}Profiles`, assets: `${PP}ProfileAssetManagement`,
  metrics: `${PP}Metrics`, messaging: `${PP}Messaging`,
  auth: "https://developers.snap.com/api/marketing-api/Ads-API/"
    + "authentication",
  limits: "https://developers.snap.com/api/marketing-api/Ads-API/"
    + "rate-limits",
};

/** What each kind of post becomes on Snapchat. */
export const KINDS = {
  "short-video": "spotlight", story: "story", image: "story",
} as const;

const base = { platform: "snapchat" as const, holderConfirmsEachPost:
  false, consentsToAsk: [] as string[] };
const on = (page: string, o: Partial<MarketingCapability> = {}):
MarketingCapability => ({ ...base, offered: true,
  source: { page, date: READ_ON }, limits: [], ...o } as
  MarketingCapability);
const no = (operation: MarketingCapability["operation"]):
MarketingCapability => ({ ...base, operation, offered: false,
  limits: [] });

const POST_CONSENT = "Allow us to publish to your Snapchat Public "
  + "Profile at the times you approve.";
const READ_CONSENT = "Allow us to read the figures of your Snapchat "
  + "Public Profile and its Spotlights and Stories.";
const rate = [{ name: "requests a second for one access token (average)",
  value: 10, unit: "requests" }];

/** The capability records of Snapchat. */
export function capabilityRecords(): MarketingCapability[] {
  const pub = (contentKind: "short-video" | "story" | "image",
    limits: MarketingCapability["limits"]) => on(PAGE.assets, {
    operation: "publish", contentKind, limits: [...limits, ...rate],
    consentsToAsk: [POST_CONSENT] });
  const read = (operation: "read" | "readResults") => on(PAGE.metrics, {
    operation, limits: [{ name: "days of figures kept", value: 90,
      unit: "days" }, ...rate], consentsToAsk: [READ_CONSENT] });
  return [
    pub("short-video", [{ name: "seconds of film (5 to 300)", value: 300,
      unit: "seconds" }, { name: "days a post may be scheduled ahead",
      value: 30, unit: "days" }, { name: "file size", value: 1_000_000_000,
      unit: "bytes" }]),
    pub("story", [{ name: "seconds of film (5 to 300)", value: 300,
      unit: "seconds" }]),
    pub("image", [{ name: "pixels wide", value: 4320, unit: "pixels" },
      { name: "pixels tall", value: 7680, unit: "pixels" }]),
    on(PAGE.assets, { operation: "removePost",
      limits: [], consentsToAsk: [] }),
    read("read"), read("readResults"),
    no("listConversations"), no("reply"), no("moderate"),
    no("boost"), no("createCampaign"), no("updateCampaign"),
    no("createAudience"), no("activate"), no("pause"),
    no("setAccountLimit"), no("readSpend"), no("readInvoices"),
  ];
}
