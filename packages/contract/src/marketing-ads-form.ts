// The ads order form (CAM-03): what the client ticks and types before
// we manage their paid ads. One record for each order. Two amounts of
// money stay apart: the monthly ad budget is the client's own, paid to
// the platforms on their own ad account; our fee is a different amount
// and is not held here (prices are held, so its slot is unpriced).
import { z } from "zod";
import { MARKETING_RUNAWAY_CHARS } from "./primitives";
import { MARKETING_URL_CHARS } from "./marketing-bounds";
import { adsGoalRefusal } from "./marketing-ads-goals";

/** The platforms a client may tick (Google includes YouTube). */
export const ADS_PLATFORMS = ["meta", "tiktok", "google", "snapchat",
  "linkedin", "x", "reddit"] as const;
/** Which reply doors each platform really has: a platform with no door
 * is promised none, on the client's page or by the agent. Meta's
 * messages close after 24 hours. */
export const ADS_REPLY_DOORS: Record<(typeof ADS_PLATFORMS)[number],
  { comment: boolean; message: boolean; windowHours?: number }> = {
  meta: { comment: true, message: true, windowHours: 24 },
  tiktok: { comment: true, message: false },
  google: { comment: true, message: false },
  linkedin: { comment: true, message: false },
  x: { comment: true, message: false },
  snapchat: { comment: false, message: false },
  reddit: { comment: false, message: false },
};
export const ADS_GOALS = ["enquiries", "sales", "visits", "followers",
  "bookings", "installs", "awareness"] as const;
/** The seven emirates of the UAE, and nothing outside them. */
export const ADS_EMIRATES = ["abu-dhabi", "dubai", "sharjah", "ajman",
  "umm-al-quwain", "ras-al-khaimah", "fujairah"] as const;
export const ADS_LANGUAGES = ["english", "modern-standard-arabic",
  "emirati-arabic"] as const;
/** The package tiers are not decided: the slot may stay open. */
export const ADS_TIERS = ["start", "grow", "everywhere"] as const;

/** Conversion events a sales ad may count (the purchase funnel). */
export const ADS_SALES_EVENTS = ["PURCHASE", "ADD_TO_CART",
  "INITIATED_CHECKOUT", "ADD_PAYMENT_INFO", "ADD_TO_WISHLIST"] as const;
const MetaId = z.string().trim().regex(/^\d{5,30}$/,
  "a number of 5 to 30 digits, as Meta shows it");
const Https = z.string().trim()
  // bound: url: the longest address browsers carry
  .max(MARKETING_URL_CHARS).regex(/^https:\/\/[^\s"'<>]+$/,
  "an address that begins https://");

/** Where Meta sends the people who act, for the goals that need one:
 * an instant form for enquiries and bookings, a pixel for sales and a
 * store page for installs (the Meta Page, pixel and app are the
 * client's own). */
export const MarketingAdsDestination = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("instant-form"), pageId: MetaId,
    formId: MetaId, link: Https }),
  z.strictObject({ kind: z.literal("pixel"), pixelId: MetaId,
    event: z.enum(ADS_SALES_EVENTS) }),
  z.strictObject({ kind: z.literal("app"), appId: MetaId,
    store: z.enum(["apple", "google"]), storeUrl: Https }),
]);
export type MarketingAdsDestination =
  z.infer<typeof MarketingAdsDestination>;

/** The kind of destination each goal needs on Meta; the other goals
 * (visits, followers, awareness) are made from the client's own posts
 * and need none. */
export const ADS_GOAL_DESTINATION = { enquiries: "instant-form",
  bookings: "instant-form", sales: "pixel", installs: "app" } as const;

const Text = (max: number) => z.string().trim()
  .min(1).max(MARKETING_RUNAWAY_CHARS)
  .meta({ aim: max });

const Ticked = z.strictObject({
  platform: z.enum(ADS_PLATFORMS),
  /** The client's own ad account (an id or a link); `null` when they
   * have none yet: the study finds that, the form does not refuse. */
  adAccount: Text(200).nullable(),
});

/** What the client sends from the form. */
export const MarketingAdsFormInput = z.strictObject({
  // bound: platform: one entry for each ad platform there is
  platforms: z.array(Ticked).min(1).max(ADS_PLATFORMS.length),
  goal: z.enum(ADS_GOALS),
  emirates: z.array(z.enum(ADS_EMIRATES)).min(1),
  languages: z.array(z.enum(ADS_LANGUAGES)).min(1),
  /** Whole dirhams a month, typed by the client, paid by them to the
   * platforms. Never added to our fee, never taken by us. */
  monthlyAdBudgetAed: z.number().int().positive().max(10_000_000),
  /** The tier asked for, or `null` to leave the choice open. */
  tier: z.enum(ADS_TIERS).nullable(),
  /** Where Meta sends people: needed when Meta is ticked and the goal
   * is enquiries, bookings, sales or installs; else left out. */
  destination: MarketingAdsDestination.nullable().optional(),
}).superRefine((v, ctx) => {
  const refused = adsGoalRefusal(v.goal,
    v.platforms.map((p) => p.platform));
  if (refused) ctx.addIssue({ code: "custom", path: ["goal"],
    message: refused });
  const need = ADS_GOAL_DESTINATION[v.goal as keyof
    typeof ADS_GOAL_DESTINATION];
  if (!refused && need && v.platforms.some((p) => p.platform === "meta")
    && v.destination?.kind !== need) ctx.addIssue({ code: "custom",
    path: ["destination"], message: `Meta needs ${need === "pixel"
      ? "your pixel and the event to count" : need === "app"
        ? "your app and its store page" : "your Page, its instant form "
          + "and a link"} for the goal "${v.goal}"` });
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
  /** Our fee: a different amount, held unpriced (4ro). */
  package: z.strictObject({
    tier: z.enum(ADS_TIERS).nullable(),
    price: z.null(),
  }),
  /** Where Meta sends people, when the goal needs one. */
  destination: MarketingAdsDestination.optional(),
});
export type MarketingAdsForm = z.infer<typeof MarketingAdsForm>;

/** Arabic-Indic and Persian digits as plain ones: a client may type
 * the budget in Arabic numerals (the Arabic-Indic digits for 5000). */
const digits = (t: string) => t.replace(/[\u0660-\u0669\u06f0-\u06f9]/g,
  (c) => String(c.charCodeAt(0) - (c.charCodeAt(0) >= 0x06f0 ? 0x06f0
    : 0x0660)));

/** The destination the fields give for the goal ticked, or `null`
 * when that goal's fields are all empty. */
function destinationOf(s: (k: string) => string): unknown {
  const goal = s("goal") as keyof typeof ADS_GOAL_DESTINATION;
  const kind = ADS_GOAL_DESTINATION[goal];
  const bare = (o: Record<string, string>) =>
    Object.values(o).every((x) => x === "") ? null : o;
  if (kind === "pixel") return bare({ pixelId: s("pixel-id"),
    event: s("pixel-event") }) && { kind, pixelId: s("pixel-id"),
    event: s("pixel-event") };
  if (kind === "instant-form") return bare({ pageId: s("lead-page"),
    formId: s("lead-form"), link: s("lead-link") }) && { kind,
    pageId: s("lead-page"), formId: s("lead-form"), link: s("lead-link") };
  if (kind === "app") return bare({ appId: s("app-id"),
    storeUrl: s("app-url") }) && { kind, appId: s("app-id"),
    store: s("app-store"), storeUrl: s("app-url") };
  return null;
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
  return {
    platforms: ticked.map((platform) => ({ platform,
      adAccount: s(`account-${platform}`) || null })),
    goal: s("goal"),
    emirates: f.getAll("emirate").map(String),
    languages: f.getAll("language").map(String),
    monthlyAdBudgetAed: /^\d+$/.test(budget) ? Number(budget) : NaN,
    tier: s("tier") || null,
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
