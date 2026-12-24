// The staged questions of every service's order conversation (LEDGER
// 4pj): the contract's mirror of org/intake/<service>.json. The files
// hold the questions in English and Arabic and the pack file each came
// from; this holds what the gates need: the services, the stages, and
// which fields are required. A test fails when the two differ.
import { z } from "zod";
import { marketingData } from "./marketing-product-ids";
import { Timestamp } from "./primitives";
import { boundedData } from "./marketing-product-ids";

/** Every service that has an order conversation: the one a client may
 * order, those listed as coming at sign-up, and the social and paid
 * services of org/services.json. */
export const MARKETING_INTAKE_SERVICES = ["website", "organic-social",
  "paid", "paid-social", "paid-search", "search-keywords",
  "search-optimisation", "email-and-messaging", "conversion",
  "logo-identity"] as const;
export const MarketingIntakeService = z.enum(MARKETING_INTAKE_SERVICES);
export type MarketingIntakeService = z.infer<typeof MarketingIntakeService>;

/** The five stages, in the order they are asked. */
export const MARKETING_INTAKE_STAGES = ["business-goal",
  "taste-references", "scope", "technical-launch", "local-details"] as const;

/** What every service's conversation also records, beside the fields:
 * the client's reference sites, which assets are missing, and the
 * deliverable list the client confirms. */
export const MARKETING_INTAKE_RECORDS = ["benchmarks", "assets",
  "deliverables"] as const;

/** The kinds of asset a client may lack. */
export const MARKETING_INTAKE_ASSET_KINDS = ["copy", "photos", "logo"] as const;

/** Per service: the answers the order cannot move without (`required`,
 * the sector is a separate record, LEDGER 4ph, 4pi), and the ones asked
 * but may stay empty. `site`: the answer sets the scenario and runs the
 * survey. `brandSource`: the logo, colours and fonts are recorded. */
/** The questions that carry who buys and why the client is stronger
 * (LEDGER 4zd, 4ze). The chat will not hand over without them; a signed
 * intake is not refused for lacking them, so one signed before the
 * questions existed still stands. */
export const MARKETING_CHAT_ASKED = ["buyer", "today", "annoys", "proof",
  "notReady"] as const;

export const MARKETING_INTAKE_FIELDS: Record<MarketingIntakeService, {
  site: boolean; brandSource: boolean;
  required: readonly string[]; optional: readonly string[];
}> = {
  "conversion": {
    site: false, brandSource: false,
    required: ["contact", "offer", "goal", "whyUs",
              "feel", "pages", "numbers", "language", "tools",
              "editor", "launch"],
    optional: [...MARKETING_CHAT_ASKED, "traffic", "licence"] },
  "email-and-messaging": {
    site: false, brandSource: false,
    required: ["contact", "offer", "goal", "whyUs",
              "feel", "channels", "list", "flows", "language",
              "platform", "domain", "launch"],
    optional: [...MARKETING_CHAT_ASKED, "licence"] },
  "logo-identity": {
    site: false, brandSource: false,
    required: ["contact", "offer", "goal", "whyUs",
              "feel", "names", "usages", "language", "approver",
              "files", "launch"],
    optional: [...MARKETING_CHAT_ASKED, "avoid", "oldmark",
              "rivalLogos", "legalName", "publicAddress",
              "publicPhone", "publicEmail", "website", "about",
              "services", "licenceNumber", "licence"] },
  "organic-social": {
    site: false, brandSource: false,
    required: ["contact", "offer", "goal", "audience",
              "whyUs", "feel", "channels", "cadence",
              "language",
              "community", "access", "approvals", "launch"],
    optional: [...MARKETING_CHAT_ASKED, "licence"] },
  "paid-search": {
    site: false, brandSource: false,
    required: ["contact", "offer", "goal", "whyUs",
              "feel", "services", "campaigns", "budget", "areas",
              "language", "landing", "tracking", "launch"],
    optional: [...MARKETING_CHAT_ASKED, "licence"] },
  "paid-social": {
    site: false, brandSource: false,
    required: ["contact", "offer", "goal", "whyUs",
              "feel", "channels", "budget", "audience",
              "language", "destination", "access", "launch"],
    optional: [...MARKETING_CHAT_ASKED, "licence"] },
  "paid": {
    site: false, brandSource: false,
    required: ["contact", "offer", "goal", "whyUs",
              "feel", "channels", "budget", "audience",
              "language", "tracking", "access", "launch"],
    optional: [...MARKETING_CHAT_ASKED, "licence"] },
  "search-keywords": {
    site: false, brandSource: false,
    required: ["contact", "offer", "goal", "whyUs",
              "feel", "services", "areas", "language", "site",
              "launch", "spellings"],
    optional: [...MARKETING_CHAT_ASKED, "tools"] },
  "search-optimisation": {
    site: false, brandSource: false,
    required: ["contact", "offer", "goal", "whyUs",
              "feel", "site", "priorities", "locations",
              "language", "access", "developer", "launch"],
    optional: [...MARKETING_CHAT_ASKED, "licence"] },
  "website": {
    site: true, brandSource: true,
    required: ["contact", "site", "offer", "action",
              "whyUs", "feel", "pages", "tools", "language",
              "domain", "launch", "enquiries"],
    optional: [...MARKETING_CHAT_ASKED, "exports", "testimonials", "prices",
              "traffic", "maintainer", "licence"] },
};

const Lines = z.array(marketingData(200)).min(1);
const Pair = z.strictObject({ en: Lines, ar: Lines });
const Source = z.union([marketingData(200),
  // bound: path: a pack file and its heading
  z.array(marketingData(100)).length(2)]);

/** One question of a set. */
export const MarketingIntakeQuestion = z.strictObject({
  id: boundedData(40, "id"),
  field: marketingData(40).optional(),
  records: z.enum(MARKETING_INTAKE_RECORDS).optional(),
  required: z.boolean(), askLast: z.boolean().optional(),
  alsoFills: z.array(marketingData(40)).optional(),
  /** Asked, and required, only of a client in one of these sectors. */
  requiredFor: z.array(marketingData(40)).min(1).optional(),
  source: Source,
  choices: z.array(z.strictObject({ en: marketingData(120),
    ar: marketingData(120) })).min(2).optional(),
  en: Lines, ar: Lines,
}).refine((q) => (q.field === undefined) !== (q.records === undefined),
  { message: "a question has a field or records, not both" });
export type MarketingIntakeQuestion = z.infer<typeof MarketingIntakeQuestion>;

/** The question set of one service, as org/intake/<service>.json. */
export const MarketingIntakeSet = z.strictObject({
  note: z.array(z.string()),
  service: MarketingIntakeService,
  name: z.strictObject({ en: marketingData(80), ar: marketingData(80) }),
  needs: z.strictObject({ site: z.boolean(), brandSource: z.boolean() }),
  stages: z.array(z.strictObject({
    id: z.enum(MARKETING_INTAKE_STAGES),
    title: z.strictObject({ en: marketingData(80), ar: marketingData(80) }),
    questions: z.array(MarketingIntakeQuestion).min(1) }))
    // bound: rule 4pj: one entry for each of the five stages
    .length(MARKETING_INTAKE_STAGES.length),
  guardrails: z.strictObject({
    /** Offered when the client names no reference sites. */
    directions: z.array(z.strictObject({ id: boundedData(40, "id"),
      en: Lines, ar: Lines })).min(1),
    assetKinds: z.array(z.enum(MARKETING_INTAKE_ASSET_KINDS)).min(1),
    /** What the client types to confirm the deliverable list. */
    confirmWords: z.array(marketingData(40)).min(1) }),
});
export type MarketingIntakeSet = z.infer<typeof MarketingIntakeSet>;

/** The platforms a client may give an account handle on. */
export const MARKETING_HANDLE_PLATFORMS = ["instagram", "tiktok",
  "facebook", "x", "youtube", "linkedin", "snapchat", "pinterest",
  "threads"] as const;

/** A reference the client named, and what they like about it: a web
 * address the client typed, or an account handle on a platform. A
 * handle stays a handle and is never turned into a web address. */
export const MarketingBenchmark = z.union([
  z.strictObject({ url: boundedData(400, "url"), like: marketingData(300) }),
  z.strictObject({ handle: z.string().regex(/^@[\w.]{1,60}$/),
    platform: z.enum(MARKETING_HANDLE_PLATFORMS),
    like: marketingData(300) }),
]);
export type MarketingBenchmark = z.infer<typeof MarketingBenchmark>;

/** Which assets the client does not have (LEDGER 4pj): the build then
 * writes placeholder copy and makes pictures, marked as placeholders. */
export const MarketingAssetsMissing = z.strictObject({
  copy: z.boolean(), photos: z.boolean(), logo: z.boolean() });
export type MarketingAssetsMissing = z.infer<typeof MarketingAssetsMissing>;

/** The deliverable list the client confirms by typing the word: the
 * hash is of the lines, so a changed list is a different one. */
export const MarketingDeliverables = z.strictObject({
  list: z.array(marketingData(300)).min(1),
  sha256: z.string().regex(/^[0-9a-f]{64}$/),
  confirmedSha256: z.string().regex(/^[0-9a-f]{64}$/).optional(),
  confirmedAt: Timestamp.optional() });
export type MarketingDeliverables = z.infer<typeof MarketingDeliverables>;
