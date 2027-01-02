// The intake chat of a service order (LEDGER 4lm, 4lq, 4ls): a web
// agency's discovery meeting held by an agent. The agent decides what
// to ask and writes the draft brief in its own headings; the code
// holds only gates: a tiny floor of facts the business cannot run
// without, the site survey for an upgrade, a second agent's recorded
// "enough" on the current brief, and the client's own confirmation.
import { MarketingPassedWords } from "./marketing-support-entry";
import { MarketingArabicVariety } from "./marketing-arabic-variety";
import { z } from "zod";
import { MarketingBrandSource } from "./marketing-brand-source";
import {
  MarketingAssetsMissing, MarketingBenchmark, MarketingDeliverables,
  MarketingIntakeService,
} from "./marketing-intake-stages";
import { MarketingClientId, marketingData } from "./marketing-product-ids";
import { MARKETING_RUNAWAY_CHARS, Timestamp } from "./primitives";
import { MarketingSector } from "./marketing-reference-index";
import { boundedData } from "./marketing-product-ids";
import { MARKETING_RUNAWAY_ITEMS } from "./marketing-bounds";
import {
  MarketingPositioning, MarketingPositioningResearch,
} from "./marketing-positioning";
import {
  MarketingMaterial, MarketingNeed, MarketingUploadLook,
} from "./marketing-intake-needs";

/** The services a client may pick at sign-up. */
export const MARKETING_SIGNUP_SERVICES = ["website", "logo-identity",
  "organic-social", "search-optimisation", "paid-social"] as const;
export const MarketingSignupService = z.enum(MARKETING_SIGNUP_SERVICES);
export type MarketingSignupService = z.infer<typeof MarketingSignupService>;
/** One chat for each service of a client (LEDGER 5di, 4rk): the
 * website's keeps the client's own key, the others the client and the
 * service. `ref` is a client, or `client/service`. */
export const marketingChatKey = (client: string, service: string) =>
  service === "website" ? client : `${client}/${service}`;
export const marketingChatRef = (client: string, service?: string) =>
  !service || service === "website" ? client : `${client}/${service}`;
export const marketingChatSplit = (ref: string) => {
  const [client = "", service = "website"] = ref.split("/");
  return { client, service };
};

/** `upgrade`: the client has a site, which is surveyed. `new`: it has
 * none; no survey, and the conversation differs (LEDGER 4ls). */
export const MARKETING_INTAKE_SCENARIOS = ["upgrade", "new"] as const;
export const MarketingIntakeScenario = z.enum(MARKETING_INTAKE_SCENARIOS);
export type MarketingIntakeScenario = z.infer<typeof MarketingIntakeScenario>;

/** The answers of a conversation are kept in `floor`, by field id; the
 * fields and which are required come from the service's question set
 * (marketing-intake-stages.ts, LEDGER 4pj). */

/** The client's or our team's words, never cut (4za). */
// bound: rule: the runaway stop every text of a chat stands under
const WHOLE = marketingData(MARKETING_RUNAWAY_CHARS);

/** `said` is the index in `turns` of the client's message the answer
 * stands in, filed by code; an entry without it is not the client's. */
const At = z.strictObject({ value: marketingData(600), at: Timestamp,
  // bound: id: a turn index
  said: z.string().max(60).optional(),
  /** A held answer the closing read is still to decide (5dq): our
   * question and the client's exact reply. */
  toRead: z.strictObject({ question: WHOLE, reply: WHOLE,
    /** The value had passed its guards: never dropped undecided. */
    kept: z.literal(true).optional() }).optional(),
  /** The uploaded file the answer is, where it is a file. */
  file: boundedData(200, "id").optional() });


/** What the survey of the client's own site gave, kept short. */
export const MarketingWebsiteStudy = z.discriminatedUnion("read", [
  z.strictObject({
    read: z.literal(true), address: marketingData(400), at: Timestamp,
    pages: z.number().int().min(0), pagesRead: z.number().int().min(0),
    languages: z.array(marketingData(12)),
    byKind: z.array(z.strictObject({ kind: marketingData(20),
      of: z.number().int().min(0), read: z.number().int().min(0) })),
    homeTitle: marketingData(300, 0), homeWords: z.number().int().min(0),
    homeHeadings: z.array(marketingData(200)),
    linkedAccounts: z.number().int().min(0),
    /** Whether the survey found a logo on the site (LEDGER 4lx): `yes`
     * on a strong hint (a logo in the header or navigation, or the
     * site's icon), `no` when the viewer looked and found none,
     * `unknown` when it did not look or had only an og:image. */
    logoFound: z.enum(["yes", "no", "unknown"]).default("unknown"),
    /** The address of the logo found, the site copy for the brand. */
    logoUrl: boundedData(400, "url").optional() }),
  z.strictObject({
    read: z.literal(false), address: marketingData(400), at: Timestamp,
    why: marketingData(400) }),
]);
export type MarketingWebsiteStudy = z.infer<typeof MarketingWebsiteStudy>;

/** The client messages an agent's turn answers: a chat record takes a
 * reply to the same ones once. Older turns have none. */
export const MarketingAnswersTo = z.array(marketingData(200)).min(1)
  .max(MARKETING_RUNAWAY_ITEMS).optional();

const Turn = z.strictObject({
  from: z.enum(["agent", "client"]), text: marketingData(4000),
  at: Timestamp,
  /** The client messages this client's turn holds, by their ids. */
  ids: MarketingAnswersTo, answers: MarketingAnswersTo,
  /** Our own note of something done: for the seat, on no client page. */
  event: z.literal(true).optional(),
  /** On a file's reading that came after later words of the client: the
   * turn that sent the file, whose age the reading has. */
  of: z.number().int().min(0).optional() });
export type MarketingIntakeTurn = z.infer<typeof Turn>;

/** A file the client handed over in the chat, read to text. */
export const MarketingIntakeUpload = z.strictObject({
  name: marketingData(120), ref: boundedData(200, "id"),
  read: z.boolean(), summary: marketingData(1000, 0), at: Timestamp,
  /** The seat that reads or looks at it was silent: asked again. */
  waiting: z.literal(true).optional(),
  /** On the record and being read since; no yes is given meanwhile. */
  reading: Timestamp.optional(),
  /** The question the file answers, when it has its own: a rival's
   * logo is never read as the client's material. */
  field: z.enum(["rivalLogos"]).optional(),
  /** What an agent saw when it looked at a picture. */
  look: MarketingUploadLook.optional(),
  /** A logo file's own colours, counted by code; none: unreadable.
   * bound: guard, our own reader keeps four and no client writes it */
  colours: z.array(z.string().regex(/^[0-9A-F]{6}$/)).max(4)
    .optional(),
  /** The door's answer for this picture, written when the intake is
   * filed. The order's tools read this and nothing else of it; absent,
   * the picture is held. */
  use: z.strictObject({ allowed: z.boolean(),
    // bound: id: a sha-256 in hex, and a question's record id
    print: z.string().max(64), consent: z.string().max(60).optional(),
    why: marketingData(300).optional(),
    /** Held now, and usable or unmarked before: made work may hold it. */
    was: z.boolean().optional() }).optional() });
export type MarketingIntakeUpload = z.infer<typeof MarketingIntakeUpload>;

/** The second agent's judgement of the draft brief, read cold. */
export const MarketingIntakeReview = z.strictObject({
  enough: z.boolean(), gaps: z.array(marketingData(400)),
  /** Nice to have, never blocking. */
  later: z.array(marketingData(400)).default([]),
  by: z.literal("account-manager"), briefVersion: z.number().int().min(0),
  scenario: MarketingIntakeScenario, at: Timestamp,
  /** The lines read whole, each with a mark of what it then held. */
  // bound: id: a line's field and a sha256
  whole: z.array(z.string().max(130)).optional(),
  /** The print of all that stood when this was given. */
  // bound: id: a sha256
  print: z.string().max(64).optional() });
export type MarketingIntakeReview = z.infer<typeof MarketingIntakeReview>;

/** What a website visitor is to do, in the client's order, each with
 * where it leads: the site's buttons are made from these alone. */
// bound: guard: a page leads with a few actions, never a menu of them
export const MarketingVisitorActions = z.array(z.strictObject({
  action: marketingData(80), target: marketingData(300) })).min(1).max(8);
export type MarketingVisitorActions =
  z.infer<typeof MarketingVisitorActions>;

/** The sections that list pages, one line a page: a long list of pages
 * never breaks them. */
const PAGE_SECTIONS = ["What we understood from your pages",
  "ما فهمناه من صفحاتكم", "Pages we could not open in time",
  "صفحات لم نتمكن من فتحها في الوقت"];
const DraftBrief = z.record(marketingData(60),
  // bound: count: a line a page the client named
  marketingData(100_000)).refine((b) => Object.entries(b).every(([h, v]) =>
  PAGE_SECTIONS.includes(h) || v.length <= 2000),
{ message: "a brief section is at most 2000 characters" });

/** The chat of one order. Key: the client. */
export const MarketingIntakeChatState = z.strictObject({
  client: MarketingClientId,
  /** The Arabic the client asked for (LEDGER 4rh); absent: formal. */
  arabicVariety: MarketingArabicVariety.optional(),
  order: marketingData(100),
  /** The orders this chat served before, oldest first: one for each
   * mark in its turns (LEDGER 5dp). */
  // bound: rule: one each time the client buys the service again
  earlier: z.array(marketingData(100)).optional(),
  service: MarketingIntakeService,
  status: z.enum(["open", "confirmed", "handed-over"]),
  /** Set when the site fact is known: an address is `upgrade`. */
  scenario: MarketingIntakeScenario.nullable(),
  turns: z.array(Turn).max(MARKETING_RUNAWAY_ITEMS),
  floor: z.record(marketingData(40), At),
  /** Consents the client refused, with the message that did. */
  declined: z.record(marketingData(40), At).optional(),
  /** Answers already known, put in `floor` before the client spoke and
   * still to be confirmed or corrected by the client: field -> where it
   * came from. A field leaves this list when the client answers it. */
  prefilled: z.record(marketingData(40), z.enum(["sign-up",
    "site-study", "profile", "read"])).optional(),
  /** Where and on which day a `read` answer was found (5dq). */
  readFrom: z.record(marketingData(40), z.strictObject({
    // bound: rule: a few addresses of one reading
    from: z.array(marketingData(400)).max(6),
    // bound: id: a date
    day: z.string().max(10) })).optional(),
  /** The product of the client this order is for (4yy, 4zq). */
  product: marketingData(120).optional(),
  /** Reference sites the client named, with what they like (4pj). */
  benchmarks: z.array(MarketingBenchmark).default([]),
  /** The permit answer the reader could not settle: asked once more,
   * and with our team once it is still unclear (4gk). */
  permitUnclear: z.object({ said: z.string(),
    team: z.literal(true).optional() }).strict().optional(),
  /** The turn that first asked for a permit not yet on the record. */
  permitAsked: z.number().int().nonnegative().optional(),
  /** A logo whose colours code could not read: the turn that asked for
   * them, its file, and whether it is now our team's. */
  logoColours: z.strictObject({ asked: z.number().int().nonnegative(),
    file: boundedData(200, "id"), team: z.literal(true).optional() })
    .optional(),
  /** Which assets the client lacks; absent until recorded. */
  assetsMissing: MarketingAssetsMissing.optional(),
  /** The exact list of what will be delivered, and its confirmation. */
  deliverables: MarketingDeliverables.optional(),
  /** What a word guard sent back, by field: kept when the client says
   * it again or confirms it. */
  sentBack: z.record(marketingData(40), z.strictObject({
    value: marketingData(600),
    // bound: count: a turn index
    turn: z.number().int().min(0),
    // bound: count: times a guard sent this line back
    times: z.number().int().min(1).optional() })).optional(),
  /** A must that came twice without the thing: their words and our
   * question, for our team's row; `ruling` once the row is answered. */
  musts: z.record(marketingData(40), z.strictObject({
    words: WHOLE, question: WHOLE,
    // bound: id: a turn index
    said: z.string().max(60),
    /** Which opening of the line, on this order, the row is for. */
    // bound: count: times the line opened again
    opening: z.number().int().min(0).optional(),
    /** The line closed since: opening again files a new row. */
    closed: z.literal(true).optional(),
    /** They have none. */
    lack: z.literal(true).optional(),
    ruling: z.strictObject({ row: marketingData(60),
      by: marketingData(40), answer: WHOLE,
      // what it was given on
      value: WHOLE, said: marketingData(200),
      at: z.string().optional() }).optional()
  })).optional(),
  /** We asked "is this your logo?" of this upload, at this turn. */
  askedLogo: z.strictObject({ ref: boundedData(200, "id"),
    // bound: count: a turn index
    turn: z.number().int().min(0),
    /** The closing read could not tell: asked once more. */
    again: z.literal(true).optional() }).optional(),
  /** The held line our message at this turn asks back. */
  askedBack: z.strictObject({ field: marketingData(40),
    // bound: count: a turn index
    turn: z.number().int().min(0) }).optional(),
  /** The lines the client's yes was given over: none is added after. */
  // bound: guard: one entry for each line of the list
  confirmedLines: z.array(marketingData(40)).max(200).optional(),
  /** The draft brief: the agent's own headings, its own words. */
  brief: DraftBrief,
  /** The order headings and form fields were first recorded in: a
   * store may hand an object's keys back in another order. */
  rowOrder: z.strictObject({ brief: z.array(marketingData(60)),
    form: z.array(marketingData(40)) }).optional(),
  /** Rises each time the brief changes; a review is of one version. */
  briefVersion: z.number().int().min(0),
  uploads: z.array(MarketingIntakeUpload).max(MARKETING_RUNAWAY_ITEMS),
  /** Whether the client has a brand; absent until the agent records it. */
  brandSource: MarketingBrandSource.optional(),
  /** The business sector, asked first (LEDGER 4ph, 4pi): the client's
   * own words, the sector the agent resolved them to, and whether it is
   * a sector the flow adds for this order. */
  sectorWords: marketingData(300).optional(),
  sector: MarketingSector.optional(),
  sectorNew: z.boolean().optional(),
  /** On an upgrade, the client said in the chat it has no logo; needed
   * for brand `none`, beside the survey finding none (LEDGER 4lx). */
  noLogoConfirmedAt: Timestamp.optional(),
  study: MarketingWebsiteStudy.nullable(),
  /** What the research read of the buyer and the market (4ze). */
  research: MarketingPositioningResearch.optional(),
  /** Who buys and why the client is stronger, as it will be written
   * from; each line with its client answer or source. */
  positioning: MarketingPositioning.optional(),
  /** The needs of the order as last worked out (LEDGER 5bw). */
  needs: z.array(MarketingNeed).max(MARKETING_RUNAWAY_ITEMS).optional(),
  /** The files that meet them, with source and permission. */
  materials: z.array(MarketingMaterial).max(MARKETING_RUNAWAY_ITEMS)
    .optional(),
  /** The latest review of the brief, if any. */
  review: MarketingIntakeReview.optional(),
  /** The current brief has the reviewer's yes: the client may confirm. */
  ready: z.boolean(),
  /** The watch took this conversation off the normal road: nothing is
   * sold or charged; `told` says whether our team got the notice. */
  safeRoad: z.strictObject({ at: Timestamp, reason: marketingData(2000),
    turn: z.number().int().min(0), told: z.boolean(),
    /** The one line sent after a manager ruled on the reply stopped. */
    passed: MarketingPassedWords.optional(),
    /** The same service bought again while this waited: the new order
     * and what the client wrote since. */
    again: z.strictObject({ order: marketingData(100), at: Timestamp,
      words: z.array(Turn).max(MARKETING_RUNAWAY_ITEMS) }).optional(),
    /** A waiting hand-over's line not yet passed, and when it was
     * tried and sent nothing. */
    late: z.strictObject({ tries: z.array(Timestamp)
      .max(MARKETING_RUNAWAY_ITEMS),
    draft: z.strictObject({ en: marketingData(2000),
      ar: marketingData(2000) }).optional(),
    /** Drafts of this round the checker refused: two, then held. */
    noes: z.number().int().min(0).max(2).optional(),
    /** The last reading said the client may be giving up. */
    lost: z.literal(true).optional(),
    /** The last pass threw: a second in a row is told. */
    faulted: z.literal(true).optional(),
    /** The store refused the line: told, and not asked for again. */
    stuck: z.literal(true).optional() }).optional() }).optional(),
  /** Times in a row the seat gave no answer; absent once it has. */
  silences: z.number().int().min(1).optional(),
  /** Why the agent's last try was refused, for its next turn. */
  notice: marketingData(1200, 0).optional(),
  /** The client's one yes to the whole brief, before the link: the pay
   * door asks for it, for this order and this brief. */
  briefYes: z.strictObject({ order: marketingData(100), at: Timestamp,
    by: marketingData(200), hash: marketingData(64) }).optional(),
  /** The order's form as the chat holds it, filed at the yes. */
  // bound: id: a form field's name
  orderForm: z.record(z.string().max(40), z.unknown()).optional(),
  actions: MarketingVisitorActions.optional(),
  confirmedAt: Timestamp.optional(),
  /** The file of the signed intake, once handed over. */
  signedRef: boundedData(200, "id").optional(),
  /** Each time the client changed the list after confirming: when,
   * why, and the signed intake file it superseded (kept, not deleted). */
  reopenings: z.array(z.strictObject({ at: Timestamp,
    reason: marketingData(500), supersededRef: boundedData(200, "id")
      .optional() })).max(MARKETING_RUNAWAY_ITEMS).optional(),
  startedAt: Timestamp,
});
export type MarketingIntakeChatState =
  z.infer<typeof MarketingIntakeChatState>;

/** One line of an upgrade's change list (LEDGER 4py): a product, page or
 * service of the current site, kept, changed, removed or added. */
export const MarketingChangeItem = z.strictObject({
  kind: z.enum(["product", "page", "service"]),
  action: z.enum(["keep", "change", "remove", "add"]),
  name: marketingData(120),
  was: marketingData(120).optional(),
  status: z.enum(["live", "next", "coming"]).optional(),
});
export type MarketingChangeItem = z.infer<typeof MarketingChangeItem>;

/** The signed intake: the client brief of the website service with
 * the website study attached, the reviewer's yes and the transcript's
 * hash. */
export const MarketingSignedIntake = z.strictObject({
  artifact: z.literal("client-brief"),
  service: MarketingIntakeService,
  scenario: MarketingIntakeScenario,
  client: MarketingClientId,
  order: marketingData(100),
  version: z.literal(2),
  signedBy: z.literal("client-onboarding"),
  signedAt: Timestamp,
  clientConfirmedAt: Timestamp,
  floor: z.record(marketingData(40), At),
  benchmarks: z.array(MarketingBenchmark),
  assetsMissing: MarketingAssetsMissing,
  deliverables: MarketingDeliverables.extend({
    confirmedSha256: MarketingDeliverables.shape.sha256,
    confirmedAt: Timestamp }),
  brief: DraftBrief,
  uploads: z.array(MarketingIntakeUpload),
  needs: z.array(MarketingNeed).optional(),
  materials: z.array(MarketingMaterial).optional(),
  positioning: MarketingPositioning.optional(),
  brandSource: MarketingBrandSource.optional(),
  /** The client's business sector, asked first (LEDGER 4ph, 4pi): the
   * client's words, the sector id they resolve to, and whether the flow
   * adds it for this order (references and guidelines gathered first). */
  sectorWords: marketingData(300),
  sector: MarketingSector,
  sectorNew: z.boolean().optional(),
  noLogoConfirmedAt: Timestamp.optional(),
  websiteStudy: MarketingWebsiteStudy.nullable(),
  /** An upgrade's change list against the current site (LEDGER 4py b). */
  changeList: z.array(MarketingChangeItem).optional(),
  review: MarketingIntakeReview.extend({ enough: z.literal(true) }),
  actions: MarketingVisitorActions.optional(),
  transcript: z.strictObject({
    turns: z.number().int().min(1),
    sha256: z.string().regex(/^[0-9a-f]{64}$/) }),
});
export type MarketingSignedIntake = z.infer<typeof MarketingSignedIntake>;
