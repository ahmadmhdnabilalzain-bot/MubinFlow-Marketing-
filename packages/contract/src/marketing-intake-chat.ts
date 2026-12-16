// The intake chat of a service order (LEDGER 4lm steps 1 to 3): a
// conversation, kept as a record, that ends only when the required
// fields of the service are answered, the findings of the client's own
// site are put to the client, and the client has confirmed what was
// collected. Its output is the signed intake: the client brief of the
// website service with the website study attached, which the concept
// step needs. The agent decides what to ask; this file holds only the
// list of required fields and the shape of the records.
import { z } from "zod";
import { MarketingClientId, marketingData } from "./marketing-product-ids";
import { Timestamp } from "./primitives";

/** The services a client may pick at sign-up. */
export const MARKETING_SIGNUP_SERVICES = ["website"] as const;
export const MarketingSignupService = z.enum(MARKETING_SIGNUP_SERVICES);
export type MarketingSignupService = z.infer<typeof MarketingSignupService>;

/** One field the intake must hold before it can be handed over. */
export type MarketingIntakeFieldSpec = {
  field: string;
  /** What it is, for the agent and for a person reading the brief. */
  means: string;
  /** The only values it may hold; free text where unset. */
  allowed?: readonly string[];
  /** Said by the client as these, held as the value before. */
  aliases?: Readonly<Record<string, string>>;
  /** Asked only when the client has a website address. */
  onlyWithSite?: boolean;
};

/** The legal pages the agency supplies as a starting text. */
export const MARKETING_STANDARD_LEGAL_PAGES =
  ["privacy", "terms", "cookies"] as const;

/** The required fields of the website service, in the order the
 * agent usually reaches them. `existing-site` is an address or
 * `none`; with `none` the text plan is not applicable and the code,
 * not the agent, fills it so. */
export const MARKETING_WEBSITE_FIELDS: readonly MarketingIntakeFieldSpec[] = [
  { field: "business", means: "the business's name and what it does" },
  { field: "audience", means: "who the site is for" },
  { field: "goal", means: "what the site must do for the business" },
  { field: "languages", means: "the languages of the site",
    allowed: ["en", "ar", "en+ar"] },
  { field: "pages", means: "the pages the client expects" },
  { field: "brand", means: "logo, colours, fonts and tone the client has" },
  { field: "contact", means: "how visitors reach the business" },
  { field: "approver", means: "who approves the work for the client" },
  { field: "existing-site", means: "the current website address, or none" },
  { field: "text-plan", onlyWithSite: true,
    means: "whether the existing text is kept or replaced",
    allowed: ["keep", "replace", "mixed"] },
  { field: "legal-pages", means: "who drafts the legal pages",
    allowed: ["agency-standard", "client-supplies"],
    aliases: { "no-special-need": "agency-standard" } },
];

/** Where an answer came from. `default` is a rule of the flow. */
export const MarketingIntakeSource =
  z.enum(["client", "site-study", "default"]);

const Answer = z.strictObject({
  value: marketingData(600), source: MarketingIntakeSource,
  at: Timestamp,
});
export type MarketingIntakeAnswer = z.infer<typeof Answer>;

/** A fact the survey of the client's site gave, to be put to the
 * client when `ask` is set: it stays open until the chat resolves it. */
export const MarketingSiteFinding = z.strictObject({
  id: marketingData(40),
  fact: marketingData(400),
  ask: z.boolean(),
  /** The index of the agent's turn that put it to the client. */
  put: z.number().int().min(0).optional(),
  resolved: z.strictObject({ note: marketingData(400), at: Timestamp })
    .optional(),
});
export type MarketingSiteFinding = z.infer<typeof MarketingSiteFinding>;

/** What the survey of the client's own site gave, kept short. */
export const MarketingWebsiteStudy = z.discriminatedUnion("read", [
  z.strictObject({
    read: z.literal(true),
    address: marketingData(400),
    at: Timestamp,
    pages: z.number().int().min(0),
    pagesRead: z.number().int().min(0),
    languages: z.array(marketingData(12)),
    byKind: z.array(z.strictObject({ kind: marketingData(20),
      of: z.number().int().min(0), read: z.number().int().min(0) })),
    homeTitle: marketingData(300, 0),
    homeWords: z.number().int().min(0),
    homeHeadings: z.array(marketingData(200)).max(12),
    linkedAccounts: z.number().int().min(0),
    findings: z.array(MarketingSiteFinding),
  }),
  z.strictObject({
    read: z.literal(false),
    address: marketingData(400),
    at: Timestamp,
    why: marketingData(400),
    findings: z.array(MarketingSiteFinding),
  }),
]);
export type MarketingWebsiteStudy = z.infer<typeof MarketingWebsiteStudy>;

const Turn = z.strictObject({
  from: z.enum(["agent", "client"]),
  text: marketingData(2000),
  at: Timestamp,
});
export type MarketingIntakeTurn = z.infer<typeof Turn>;

/** The chat of one order. Key: the client. */
export const MarketingIntakeChatState = z.strictObject({
  client: MarketingClientId,
  order: marketingData(100),
  service: MarketingSignupService,
  status: z.enum(["open", "confirmed", "handed-over"]),
  /** The agent said it has what it needs and the gate agreed; the
   * client may now confirm. Cleared by any later answer. */
  ready: z.boolean(),
  turns: z.array(Turn).max(400),
  answers: z.record(marketingData(40), Answer),
  extras: z.record(marketingData(60), marketingData(600)),
  study: MarketingWebsiteStudy.nullable(),
  /** The agent has been refused its turn (more than one question,
   * a value that is not allowed): the words, for the next turn. */
  notice: marketingData(400, 0).optional(),
  confirmedAt: Timestamp.optional(),
  startedAt: Timestamp,
});
export type MarketingIntakeChatState =
  z.infer<typeof MarketingIntakeChatState>;

/** The signed intake: the client brief of the website service with
 * the website study attached. The legal block says what the agency
 * supplies: a starting text the client reviews, not legal advice. */
export const MarketingSignedIntake = z.strictObject({
  artifact: z.literal("client-brief"),
  service: MarketingSignupService,
  client: MarketingClientId,
  order: marketingData(100),
  version: z.literal(1),
  signedBy: z.literal("client-onboarding"),
  signedAt: Timestamp,
  clientConfirmedAt: Timestamp,
  requiredFields: z.array(marketingData(40)).min(1),
  brief: z.record(marketingData(40), Answer),
  extras: z.record(marketingData(60), marketingData(600)),
  websiteStudy: MarketingWebsiteStudy.nullable(),
  legal: z.strictObject({
    drafter: z.enum(["agency-standard", "client-supplies"]),
    pages: z.array(z.enum(MARKETING_STANDARD_LEGAL_PAGES)),
    note: marketingData(400),
  }),
  transcript: z.strictObject({
    turns: z.number().int().min(1),
    sha256: z.string().regex(/^[0-9a-f]{64}$/),
  }),
});
export type MarketingSignedIntake = z.infer<typeof MarketingSignedIntake>;

/** The fields that apply: those that are not for a site only, or the
 * client has an address. */
export function marketingIntakeFieldsFor(
  specs: readonly MarketingIntakeFieldSpec[], hasSite: boolean,
): MarketingIntakeFieldSpec[] {
  return specs.filter((s) => hasSite || s.onlyWithSite !== true);
}
