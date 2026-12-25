// The ads order form (CAM-03): what the client ticks and types before
// we manage their paid ads. One record for each order. Two amounts of
// money stay apart: the monthly ad budget is the client's own, paid to
// the platforms on their own ad account; our fee is a different amount
// and is not held here (prices are held, so its slot is unpriced).
import { z } from "zod";
import { MARKETING_RUNAWAY_CHARS } from "./primitives";
import { MARKETING_URL_CHARS } from "./marketing-bounds";
import { adsGoalRefusal } from "./marketing-ads-goals";
import {
  ADS_NEEDS, adsBudgetRefusal, adsNeedsRefusal,
} from "./marketing-ads-needs";

/** The platforms a client may tick ("google" is Google Search only). */
export const ADS_PLATFORMS = ["meta", "tiktok", "google", "youtube",
  "snapchat", "linkedin", "x", "reddit"] as const;
/** Which reply doors each platform really has: a platform with no door
 * is promised none, on the client's page or by the agent. Meta's
 * messages close after 24 hours. */
export const ADS_REPLY_DOORS: Record<(typeof ADS_PLATFORMS)[number],
  { comment: boolean; message: boolean; windowHours?: number }> = {
  meta: { comment: true, message: true, windowHours: 24 },
  tiktok: { comment: true, message: false },
  google: { comment: true, message: false },
  youtube: { comment: false, message: false },
  linkedin: { comment: true, message: false },
  x: { comment: true, message: false },
  snapchat: { comment: false, message: false },
  reddit: { comment: false, message: false },
};
export const ADS_GOALS = ["enquiries", "sales", "visits", "followers",
  "bookings", "awareness"] as const;
/** The seven emirates of the UAE, and nothing outside them. */
export const ADS_EMIRATES = ["abu-dhabi", "dubai", "sharjah", "ajman",
  "umm-al-quwain", "ras-al-khaimah", "fujairah"] as const;
/** Ads reach the whole UAE: no platform is sent a region. */
export const ADS_UAE_ONLY = "Our ads reach the whole UAE on every "
  + "platform, not one emirate or area.";
export const ADS_LANGUAGES = ["english", "modern-standard-arabic",
  "emirati-arabic"] as const;

const MetaId = z.string().trim().regex(/^\d{5,30}$/,
  "a number of 5 to 30 digits, as Meta shows it");
const Https = z.string().trim()
  // bound: url: the longest address browsers carry
  .max(MARKETING_URL_CHARS).regex(/^https:\/\/[^\s"'<>]+$/,
  "an address that begins https://");

/** Where Meta sends the people who act, for the goals that need one: an
 * instant form (the Meta Page and form are the client's own). */
export const MarketingAdsDestination = z.strictObject({
  kind: z.literal("instant-form"), pageId: MetaId, formId: MetaId,
  link: Https });
export type MarketingAdsDestination =
  z.infer<typeof MarketingAdsDestination>;

/** The goals that need a destination on Meta; the other goals are made
 * from the client's own posts and need none. */
export const ADS_GOAL_DESTINATION = { enquiries: "instant-form",
  bookings: "instant-form" } as const;

const Text = (max: number) => z.string().trim()
  .min(1).max(MARKETING_RUNAWAY_CHARS)
  .meta({ aim: max });

const Ticked = z.strictObject({
  platform: z.enum(ADS_PLATFORMS),
  /** The client's own ad account (an id or a link); `null` when they
   * have none yet: the study finds that, the form does not refuse. */
  adAccount: Text(200).nullable(),
});

/** Why an area may not be targeted, or nothing. */
export const adsAreaRefusal = (emirates: readonly string[]):
string | undefined => new Set(emirates).size < ADS_EMIRATES.length
  ? ADS_UAE_ONLY : undefined;

/** What the client sends from the form. */
export const MarketingAdsFormInput = z.strictObject({
  // bound: platform: one entry for each ad platform there is
  platforms: z.array(Ticked).min(1).max(ADS_PLATFORMS.length),
  goal: z.enum(ADS_GOALS),
  /** All seven, or absent: an area is refused (`ADS_UAE_ONLY`). */
  emirates: z.array(z.enum(ADS_EMIRATES)).min(1)
    .default([...ADS_EMIRATES]),
  languages: z.array(z.enum(ADS_LANGUAGES)).min(1),
  /** Whole dirhams a month, typed by the client, paid by them to the
   * platforms. Never added to our fee, never taken by us. */
  monthlyAdBudgetAed: z.number().int().positive().max(10_000_000),
  /** Where Meta sends people: needed when Meta is ticked and the goal
   * is enquiries or bookings; else left out. */
  destination: MarketingAdsDestination.nullable().optional(),
  /** The answers `ADS_NEEDS` asks for the ticked platforms. */
  accounts: z
    .partialRecord(z.enum(ADS_NEEDS.map((n) => n.field)), z.string().trim()
    // bound: answer: an id or a yes, far under this
    .max(MARKETING_RUNAWAY_CHARS)).optional(),
}).superRefine((v, ctx) => {
  const ticked = v.platforms.map((p) => p.platform);
  const no = (path: string, message: string) =>
    ctx.addIssue({ code: "custom", path: [path], message });
  const area = adsAreaRefusal(v.emirates);
  if (area) no("emirates", area);
  const refused = adsGoalRefusal(v.goal, ticked);
  if (refused) no("goal", refused);
  const needs = adsNeedsRefusal(ticked, v.accounts);
  if (needs) no("accounts", needs);
  const budget = adsBudgetRefusal(v.monthlyAdBudgetAed, ticked);
  if (budget) no("budget", budget);
  if (!refused && v.goal in ADS_GOAL_DESTINATION && !v.destination
    && ticked.includes("meta")) no("destination", "Meta needs your Page, "
    + `its instant form and a link for the goal "${v.goal}"`);
  const seen = new Set<string>();
  for (const p of v.platforms) {
    if (seen.has(p.platform)) ctx.addIssue({ code: "custom",
      path: ["platforms"], message: `${p.platform} is ticked twice` });
    seen.add(p.platform);
  }
});
export type MarketingAdsFormInput = z.infer<typeof MarketingAdsFormInput>;

/** The record kept for one order. */
export const MarketingAdsForm = z.strictObject({
  order: Text(100),
  client: Text(100),
  savedAt: z.string(),
  platforms: z.array(Ticked).min(1),
  goal: z.enum(ADS_GOALS),
  emirates: z.array(z.enum(ADS_EMIRATES)).min(1),
  languages: z.array(z.enum(ADS_LANGUAGES)).min(1),
  /** When the client was shown what UAE consumer law says about Arabic
   * in adverts, beside this choice (LEDGER 5bf). */
  toldArabicLawAt: z.string().optional(),
  /** The client's own money, paid to the platforms. */
  adBudget: z.strictObject({
    monthlyAed: z.number().int().positive(),
    paidTo: z.literal("platforms"),
  }),
  /** Kept by forms saved before packages left the form; unread. */
  package: z.unknown().optional(),
  /** Where Meta sends people, when the goal needs one. */
  destination: MarketingAdsDestination.optional(),
  /** What the ticked platforms needed to know (`ADS_NEEDS`). */
  accounts: z.record(z.string(), z.string()).optional(),
});
export type MarketingAdsForm = z.infer<typeof MarketingAdsForm>;

/** Arabic-Indic and Persian digits as plain ones: a client may type
 * the budget in Arabic numerals (the Arabic-Indic digits for 5000). */
const digits = (t: string) => t.replace(/[\u0660-\u0669\u06f0-\u06f9]/g,
  (c) => String(c.charCodeAt(0) - (c.charCodeAt(0) >= 0x06f0 ? 0x06f0
    : 0x0660)));

/** The instant form the fields give for a goal that needs one, or
 * `null` when those fields are all empty. */
function destinationOf(s: (k: string) => string): unknown {
  const kind = ADS_GOAL_DESTINATION[s("goal") as
    keyof typeof ADS_GOAL_DESTINATION];
  const o = { pageId: s("lead-page"), formId: s("lead-form"),
    link: s("lead-link") };
  return kind && Object.values(o).some((x) => x !== "")
    ? { kind, ...o } : null;
}

/** Reads the form's fields (a `FormData`, or anything with `getAll`
 * and `get`) into the input. A platform is ticked by `platform`; its
 * ad account is the field `account-<platform>`. Not yet validated. */
export function marketingAdsFormFields(f: {
  get(k: string): unknown; getAll(k: string): unknown[];
}): unknown {
  const s = (k: string) => String(f.get(k) ?? "").trim();
  const ticked = f.getAll("platform").map(String);
  const budget = digits(s("budget")).replace(/[,\s\u066c\u060c]/g, "");
  const accounts = Object.fromEntries(ADS_NEEDS
    .filter((n) => ticked.includes(n.platform))
    .map((n) => [n.field, s(n.field)]).filter(([, v]) => v !== ""));
  return {
    platforms: ticked.map((platform) => ({ platform,
      adAccount: s(`account-${platform}`) || null })),
    goal: s("goal"),
    ...(f.getAll("emirate").length
      ? { emirates: f.getAll("emirate").map(String) } : {}),
    languages: f.getAll("language").map(String),
    monthlyAdBudgetAed: /^\d+$/.test(budget) ? Number(budget) : NaN,
    accounts,
    ...(destinationOf(s) ? { destination: destinationOf(s) } : {}),
  };
}

/** The form's fields, checked: the input, or the first problem. */
export function parseMarketingAdsForm(fields: unknown):
{ ok: true; input: MarketingAdsFormInput } | { ok: false; why: string } {
  const r = MarketingAdsFormInput.safeParse(fields);
  if (r.success) return { ok: true, input: r.data };
  const i = r.error.issues[0];
  return { ok: false, why: `${i?.path.join(".") ?? "form"}: `
    + `${i?.message ?? "not valid"}` };
}
