// The ads order form (CAM-03): what the client ticks and types before
// we manage their paid ads. One record for each order. Two amounts of
// money stay apart: the monthly ad budget is the client's own, paid to
// the platforms on their own ad account; our fee is a different amount
// and is not held here (prices are held, so its slot is unpriced).
import { z } from "zod";

/** The platforms a client may tick (Google includes YouTube). */
export const ADS_PLATFORMS = ["meta", "tiktok", "google", "snapchat",
  "linkedin", "x", "pinterest"] as const;
export const ADS_GOALS = ["enquiries", "sales", "visits", "followers",
  "bookings", "installs", "awareness"] as const;
/** The seven emirates of the UAE, and nothing outside them. */
export const ADS_EMIRATES = ["abu-dhabi", "dubai", "sharjah", "ajman",
  "umm-al-quwain", "ras-al-khaimah", "fujairah"] as const;
export const ADS_LANGUAGES = ["english", "modern-standard-arabic",
  "emirati-arabic"] as const;
/** The package tiers are not decided: the slot may stay open. */
export const ADS_TIERS = ["start", "grow", "everywhere"] as const;

const Text = (max: number) => z.string().trim().min(1).max(max);

const Ticked = z.strictObject({
  platform: z.enum(ADS_PLATFORMS),
  /** The client's own ad account (an id or a link); `null` when they
   * have none yet: the study finds that, the form does not refuse. */
  adAccount: Text(200).nullable(),
});

/** What the client sends from the form. */
export const MarketingAdsFormInput = z.strictObject({
  platforms: z.array(Ticked).min(1).max(ADS_PLATFORMS.length),
  goal: z.enum(ADS_GOALS),
  emirates: z.array(z.enum(ADS_EMIRATES)).min(1),
  languages: z.array(z.enum(ADS_LANGUAGES)).min(1),
  /** Whole dirhams a month, typed by the client, paid by them to the
   * platforms. Never added to our fee, never taken by us. */
  monthlyAdBudgetAed: z.number().int().positive().max(10_000_000),
  /** The tier asked for, or `null` to leave the choice open. */
  tier: z.enum(ADS_TIERS).nullable(),
}).superRefine((v, ctx) => {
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
});
export type MarketingAdsForm = z.infer<typeof MarketingAdsForm>;

/** Arabic-Indic and Persian digits as plain ones: a client may type
 * the budget in Arabic numerals (٥٠٠٠). */
const digits = (t: string) => t.replace(/[\u0660-\u0669\u06f0-\u06f9]/g,
  (c) => String(c.charCodeAt(0) - (c.charCodeAt(0) >= 0x06f0 ? 0x06f0
    : 0x0660)));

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
