// The client's own records: who it is, what it handed over, the
// switch, the settings, its scope and its content choice.
import { MarketingArabicVariety } from "./marketing-arabic-variety";
import { z } from "zod";
import { Lang, Timestamp, text } from "./primitives";
import { MarketingPeriod } from "./marketing-fields";
import { MarketingServiceId } from "./marketing-product";
import {
  MarketingClientId,
  MarketingContentKind,
  MarketingFileRef,
  MarketingHash,
  MarketingPlatformId,
  MarketingSigner,
  marketingData,
} from "./marketing-product-ids";
import { MarketingRegulatedAnswer } from "./marketing-product-regulated";
import { marketingArabicOr } from "./marketing-client-arabic";

const ARABIC = /[؀-ۿ]/;
const arabic = text(1, 200).refine((v) => ARABIC.test(v),
  { message: "must hold Arabic letters" });

/** A name in English and in Arabic. The Arabic one is in Arabic script,
 * or (`arKept`, LEDGER 4pu) is the brand exactly as written in Latin
 * letters: a brand is not translated, never transliterated. */
export const MarketingBilingualName = z.strictObject({
  en: text(1, 200),
  ar: text(1, 200),
  arKept: z.literal(true).optional(),
}).refine((n) => n.arKept === true ? n.ar === n.en : ARABIC.test(n.ar),
  { message: "must hold Arabic letters, or be the brand as written "
    + "(arKept)", path: ["ar"] });

/** Who the client is: names, sector, regulated flag, languages. Key:
 * the client. */
export const MarketingClientProfile = z.strictObject({
  client: MarketingClientId,
  names: MarketingBilingualName,
  sector: text(1, 120),
  regulated: MarketingRegulatedAnswer,
  /** How the client came: by itself (set-up only) or by a signed
   * proposal. A client fact `came-by-proposal` follows from it. */
  cameBy: z.enum(["self-serve", "proposal"]),
  /** A made-up client: it may be priced with demonstration costs. */
  sample: z.literal(true).optional(),
  /** The Arabic the client asked for (LEDGER 4rh); absent: formal. */
  arabicVariety: MarketingArabicVariety.optional(),
  languages: z.array(Lang).min(1).refine(
    (l) => new Set(l).size === l.length, { message: "no repeats" }),
  links: z.array(z.strictObject({
    kind: z.enum(["website", "store", "social", "other"]),
    url: z.httpUrl(),
  })),
});
export type MarketingClientProfile = z.infer<typeof MarketingClientProfile>;

/** What a file handed over is for. */
export const MarketingFilePurpose = z.enum([
  "logo", "profile", "licence", "catalogue", "other",
]);

/** What a statement in the client's words is: a fact about the
 * business, a wish, a limit, or a claim that needs proof. */
export const MarketingIntakeKind =
  z.enum(["fact", "wish", "limit", "claim"]);
export type MarketingIntakeKind = z.infer<typeof MarketingIntakeKind>;

/** One statement of the notes, sorted by what it is. `held` is true
 * when the words could not be cleared or sorted, so it counts as a
 * claim until a person looks. */
export const MarketingSortedStatement = z.strictObject({
  text: marketingData(400),
  kind: MarketingIntakeKind,
  held: z.boolean(),
});
export type MarketingSortedStatement =
  z.infer<typeof MarketingSortedStatement>;

/** What a paper states, as a field. */
export const MARKETING_READ_FIELDS = [
  "name_en", "name_ar", "number", "authority", "legal_form", "activity",
  "issue_date", "expiry_date", "service", "place", "contact",
] as const;

/** A field a client's paper states, with the page it was read from.
 * It is the client's own word, never checked. */
export const MarketingReadField = z.strictObject({
  field: z.enum(MARKETING_READ_FIELDS),
  value: marketingData(300),
  page: z.number().int().min(1).max(500),
  basis: z.literal("given by the client, not checked"),
});
export type MarketingReadField = z.infer<typeof MarketingReadField>;

/** One part of a long paper's text, screened and sorted before an
 * agent reads it. A held part counts as unproven claims. */
export const MarketingReadPart = z.strictObject({
  held: z.boolean(),
  claims: z.array(marketingData(400)).max(60),
});

/** How a paper was read: its whole text kept in Files in parts, the
 * fields it states. Key: the file. */
export const MarketingIntakeRead = z.strictObject({
  ref: MarketingFileRef,
  textRef: MarketingFileRef,
  chars: z.number().int().min(0),
  /** The characters of one part; the last may be shorter. */
  partChars: z.number().int().min(100),
  parts: z.array(MarketingReadPart).min(1).max(200),
  fields: z.array(MarketingReadField).max(80),
});
export type MarketingIntakeRead = z.infer<typeof MarketingIntakeRead>;

/** What the client handed over, and the notes box. Key: the client. */
export const MarketingClientIntake = z.strictObject({
  client: MarketingClientId,
  files: z.array(z.strictObject({
    purpose: MarketingFilePurpose,
    ref: MarketingFileRef,
  })),
  website: z.httpUrl().optional(),
  socialLinks: z.array(z.strictObject({
    platform: MarketingPlatformId,
    url: z.httpUrl(),
    /** Set when the host found the link on the client's own site: the
     * client's set-up screen shows it to be confirmed (LEDGER 4bl). */
    source: z.literal("site").optional(),
  })),
  notesData: marketingData(5000, 0),
  /** The notes, statement by statement; absent until sorted. */
  sorted: z.array(MarketingSortedStatement).max(60).optional(),
  /** How each long or field-bearing paper was read; absent if none. */
  reads: z.array(MarketingIntakeRead).max(20).optional(),
  submittedAt: Timestamp,
});
export type MarketingClientIntake = z.infer<typeof MarketingClientIntake>;

const Said = z.strictObject({ en: text(1, 200), ar: arabic });
const BrandEntry = z.strictObject({
  subject: z.enum(["brand", "product"]),
  written: MarketingBilingualName,
  said: Said,
});

/** How the brand and its products are written and said, confirmed by
 * the client owner. Key: the client and the version. */
export const MarketingBrandSheet = z.strictObject({
  client: MarketingClientId,
  version: z.number().int().min(1),
  entries: z.array(BrandEntry).min(1).refine(
    (e) => e.some((x) => x.subject === "brand"),
    { message: "the sheet names the brand" }),
  confirmed: z.strictObject({ by: MarketingSigner, at: Timestamp }),
}).refine((b) => b.confirmed.by.role === "client-owner",
  { message: "the client owner confirms", path: ["confirmed", "by", "role"] });
export type MarketingBrandSheet = z.infer<typeof MarketingBrandSheet>;

/** One choice of a set-up setting, in both languages. */
type SetupChoice = { value: string; en: string; ar: string };

/** The five settings of the set-up screen (`LEDGER.md` 4bq, 4br):
 * each is a choice the client ticks, never a typed answer. `default`
 * is what holds until a choice is made, and it holds nothing up. */
export const MARKETING_SETUP_SETTINGS = [
  { id: "offers", default: "no",
    legend: { en: "Prices or special offers in the campaign",
      ar:
        marketingArabicOr("contract-marketing-product-client.k001",
          "Prices or special offers in the campaign") },
    choices: [
      { value: "yes", en: "Yes, show them", ar:
        marketingArabicOr("contract-marketing-product-client.k002",
          "Yes, show them") },
      { value: "no", en: "No, leave them out", ar:
        marketingArabicOr("contract-marketing-product-client.k003",
          "No, leave them out") },
    ] },
  { id: "leads", default: "platform",
    legend: { en: "Where interested people are sent",
      ar:
        marketingArabicOr("contract-marketing-product-client.k004",
          "Where interested people are sent") },
    choices: [
      { value: "whatsapp", en: "My WhatsApp", ar:
        marketingArabicOr("contract-marketing-product-client.k005",
          "My WhatsApp") },
      { value: "platform", en: "Messages kept on the platform",
        ar:
          marketingArabicOr("contract-marketing-product-client.k006",
            "Messages kept on the platform") },
    ] },
  { id: "focus", default: "uae",
    legend: { en: "Where to focus", ar:
      marketingArabicOr("contract-marketing-product-client.k007",
        "Where to focus") },
    choices: [
      { value: "emirate", en: "The emirate of my trade licence",
        ar:
          marketingArabicOr("contract-marketing-product-client.k008",
            "The emirate of my trade licence") },
      { value: "uae", en: "The whole UAE",
        ar:
          marketingArabicOr("contract-marketing-product-client.k009",
            "The whole UAE") },
    ] },
  { id: "messages", default: "client",
    legend: { en: "Messages", ar:
      marketingArabicOr("contract-marketing-product-client.k010", "Messages") },
    choices: [
      { value: "agency", en: "The agency replies",
        ar:
          marketingArabicOr("contract-marketing-product-client.k011",
            "The agency replies") },
      { value: "client", en: "I reply", ar:
        marketingArabicOr("contract-marketing-product-client.k012",
          "I reply") },
    ] },
  { id: "comments", default: "client",
    legend: { en: "Comments from the audience",
      ar:
        marketingArabicOr("contract-marketing-product-client.k013",
          "Comments from the audience") },
    choices: [
      { value: "agency", en: "The agency replies",
        ar:
          marketingArabicOr("contract-marketing-product-client.k014",
            "The agency replies") },
      { value: "client", en: "I reply", ar:
        marketingArabicOr("contract-marketing-product-client.k015",
          "I reply") },
    ] },
] as const satisfies readonly {
  id: string; default: string; legend: { en: string; ar: string };
  choices: readonly SetupChoice[];
}[];

/** The box beside the five (`LEDGER.md` 4bm): unticked by default. */
export const MARKETING_CONSIDER_ARABIC = {
  id: "considerArabic",
  en: "Consider Arabic for content creation",
  ar: "النظر في إنتاج محتوى باللغة العربية",
} as const;

type Setting = (typeof MARKETING_SETUP_SETTINGS)[number];
const choiceOf = <S extends Setting>(s: S) =>
  z.enum(s.choices.map((c) => c.value) as [string, ...string[]]);

/** The client's choices that are not the review switch: `replies` is
 * null until chosen, `arabicCheck` is on by default. Key: the client. */
export const MarketingClientSettings = z.strictObject({
  client: MarketingClientId,
  replies: z.enum(["client", "agents"]).nullable(),
  arabicCheck: z.boolean(),
  /** After how many hours of silence a piece counts as approved: a
   * whole number from 1 to 720, or null for never. Absent: 24. */
  silenceApprovesAfterHours: z.number().int().min(1).max(720)
    .nullable().optional(),
  /** The confidence below which the viewer's answer does not clear a
   * question (0 to 1). Unset: the engine's default. */
  viewerFloor: z.number().min(0).max(1).optional(),
  /** The five set-up choices and the Arabic box (`LEDGER.md` 4bq,
   * 4br, 4bm). Absent: not chosen yet; the stated default holds. */
  offers: choiceOf(MARKETING_SETUP_SETTINGS[0]).optional(),
  leads: choiceOf(MARKETING_SETUP_SETTINGS[1]).optional(),
  focus: choiceOf(MARKETING_SETUP_SETTINGS[2]).optional(),
  messages: choiceOf(MARKETING_SETUP_SETTINGS[3]).optional(),
  comments: choiceOf(MARKETING_SETUP_SETTINGS[4]).optional(),
  considerArabic: z.boolean().optional(),
  changedAt: Timestamp,
});
export type MarketingClientSettings =
  z.infer<typeof MarketingClientSettings>;

/** A content choice: ticked kinds, or the experts decide. Key: the
 * client. */
export const MarketingContentChoice = z.discriminatedUnion("mode", [
  z.strictObject({
    client: MarketingClientId,
    mode: z.literal("boxes"),
    kinds: z.array(MarketingContentKind).min(1).refine(
      (k) => new Set(k).size === k.length, { message: "no repeats" }),
  }),
  z.strictObject({
    client: MarketingClientId,
    mode: z.literal("experts"),
  }),
]);
export type MarketingContentChoice = z.infer<typeof MarketingContentChoice>;

/** A service the client has no part in, and why. */
const OutOfScope = z.strictObject({
  service: MarketingServiceId,
  reason: text(1, 300),
});

/** The services in scope for a period and the reason for each out.
 * Key: the client and the period. */
export const MarketingScope = z.strictObject({
  client: MarketingClientId,
  period: MarketingPeriod,
  inScope: z.array(MarketingServiceId).min(1),
  out: z.array(OutOfScope),
}).superRefine((s, ctx) => {
  if (!s.inScope.includes("always")) {
    ctx.addIssue({ code: "custom", path: ["inScope"],
      message: "the always service is always in scope" });
  }
  s.out.forEach((o, i) => {
    if (s.inScope.includes(o.service)) {
      ctx.addIssue({ code: "custom", path: ["out", i, "service"],
        message: "a service is in scope or out, not both" });
    }
  });
});
export type MarketingScope = z.infer<typeof MarketingScope>;

/** The client owner accepts the terms; the wording shown is hashed.
 * Key: the client and the terms version. */
export const MarketingTermsAcceptance = z.strictObject({
  client: MarketingClientId,
  by: MarketingSigner,
  at: Timestamp,
  termsVersion: text(1, 40),
  wordingHash: MarketingHash,
}).refine((t) => t.by.role === "client-owner",
  { message: "the client owner accepts", path: ["by", "role"] });
export type MarketingTermsAcceptance =
  z.infer<typeof MarketingTermsAcceptance>;

/** The lines of the access checklist (`LEDGER.md` 4o): everything an
 * agency asks of a client it takes on. */
export const MARKETING_ACCESS_LINES = [
  "pages-and-profiles", "advertising-accounts", "analytics-and-tags",
  "search-console", "website-and-domain", "store-and-product-feed",
  "customer-list-and-email", "crm-and-messaging", "brand-files",
] as const;
export type MarketingAccessLine = (typeof MARKETING_ACCESS_LINES)[number];

/** The items the set-up screen shows to connect or hand over: one for
 * each line of the access checklist, no more and no fewer. */
export const MARKETING_SETUP_ITEMS: readonly {
  line: MarketingAccessLine; en: string; ar: string;
}[] = [
  { line: "pages-and-profiles", en: "Pages and profiles",
    ar:
      marketingArabicOr("contract-marketing-product-client.k016",
        "Pages and profiles") },
  { line: "advertising-accounts", en: "Advertising accounts",
    ar:
      marketingArabicOr("contract-marketing-product-client.k017",
        "Advertising accounts") },
  { line: "analytics-and-tags", en: "Analytics and tags",
    ar:
      marketingArabicOr("contract-marketing-product-client.k018",
        "Analytics and tags") },
  { line: "search-console", en: "Search console",
    ar:
      marketingArabicOr("contract-marketing-product-client.k019",
        "Search console") },
  { line: "website-and-domain", en: "Website and domain",
    ar:
      marketingArabicOr("contract-marketing-product-client.k020",
        "Website and domain") },
  { line: "store-and-product-feed", en: "Store and product feed",
    ar:
      marketingArabicOr("contract-marketing-product-client.k021",
        "Store and product feed") },
  { line: "customer-list-and-email", en: "Customer list and email",
    ar:
      marketingArabicOr("contract-marketing-product-client.k022",
        "Customer list and email") },
  { line: "crm-and-messaging", en: "CRM and messaging platforms",
    ar:
      marketingArabicOr("contract-marketing-product-client.k023",
        "CRM and messaging platforms") },
  { line: "brand-files", en: "The brand's own files",
    ar:
      marketingArabicOr("contract-marketing-product-client.k024",
        "The brand's own files") },
];
