// The rules that raise the never-automatic flags: pure functions on
// facts and on a classifier's fixed answers. The flagger service
// gathers the facts and stores the flags; nothing here reads a store,
// a clock or a word of outside text.
import { z } from "zod";
import {
  MARKETING_ACTION_CLASSES, MARKETING_NEVER, MarketingActionPayload,
  MarketingAgentId, Money,
} from "@payroll/contract";
import type { MarketingNeverId } from "@payroll/contract";
import { marketingRefuse } from "./common";
import type { MarketingRefusal } from "./common";
import { marketingFilsOf } from "./spend";

/** Every reason a flag rule refuses to judge. */
export const MARKETING_FLAG_CODES = ["invalid-request"] as const;
/** A reason a flag rule refuses to judge. */
export type MarketingFlagCode = (typeof MARKETING_FLAG_CODES)[number];

/** One flag to raise, and the plain facts behind it (no outside words). */
export type MarketingRaise = { id: MarketingNeverId; evidence: string };

/** The rules that judge facts. */
export const MARKETING_FLAG_RULES = [
  "spend", "regulated-advert", "audience", "destination", "setting",
  "consent", "action",
] as const;
/** The rules that only fire on values the host passes: counted as
 * host-fed, not as rules that read the stored facts themselves. */
export const MARKETING_FLAG_HOST_FED = ["destination", "setting",
  "consent"] as const;
/** The name of a rule that judges facts. */
export type MarketingFlagRule = (typeof MARKETING_FLAG_RULES)[number];

/** The fixed questions put to a classifier about words from outside. */
export const MARKETING_FLAG_QUESTIONS = [
  "complaint", "medical", "legal", "financial", "threat-or-claim",
  "data-request", "minor", "instruction-attempt",
] as const;
/** One question put to a classifier. */
export type MarketingFlagQuestion = (typeof MARKETING_FLAG_QUESTIONS)[number];

/** How a never item is detected: a rule on facts, a classification of
 * outside words, or a fact only the host layer can know (named). */
export type MarketingFlagRoute =
  | { by: "rule"; rule: MarketingFlagRule }
  | { by: "host-fed"; rule: MarketingFlagRule }
  | { by: "classification"; questions: readonly MarketingFlagQuestion[] }
  | { by: "host"; fact: string };

const rule = (r: MarketingFlagRule): MarketingFlagRoute =>
  ((MARKETING_FLAG_HOST_FED as readonly string[]).includes(r)
    ? { by: "host-fed", rule: r } : { by: "rule", rule: r });
const host = (fact: string): MarketingFlagRoute => ({ by: "host", fact });
const REPLY_QUESTIONS = MARKETING_FLAG_QUESTIONS.filter(
  (q) => q !== "data-request");

/** The route of every never item. The key type is the contract's, so a
 * new item fails the build here until it is given a route. */
export const MARKETING_FLAG_ROUTES: Record<MarketingNeverId,
  MarketingFlagRoute> = {
  "spend-above-a-limit": rule("spend"),
  "reply-to-complaint-or-regulated-question":
    { by: "classification", questions: REPLY_QUESTIONS },
  "regulated-advert-without-approval": rule("regulated-advert"),
  "add-or-restore-consent": rule("consent"),
  "widen-a-release-by-procedure": rule("setting"),
  "change-contract-term-or-price": rule("setting"),
  "change-billing-or-raise-a-cap": rule("setting"),
  "change-sender-authentication": rule("setting"),
  "change-site-prices-legal-or-settings": rule("setting"),
  "switch-off-a-safeguard": rule("setting"),
  "use-customer-list-without-consent": rule("audience"),
  "contact-clients-customers": rule("audience"),
  "send-report-or-export-without-release": rule("destination"),
  "delete-live-data-or-accounts":
    { by: "classification", questions: ["data-request"] },
  "sign-or-alter-legal-terms": host("legal terms changed"),
  "promise-a-result": host("a claim of a result"),
  "publish-claim-without-proof": host("a claim with no proof"),
  "pause-another-roles-channel": host("who paused whose channel"),
  "share-one-clients-data-with-another": host("one client's record read"),
  "hold-client-media-money": host("a flow of media money"),
  "take-or-store-a-password": host("a secret outside Secrets"),
  "start-work-before-signed-scope": host("terms and plan on record"),
  "pm-contact-the-client": rule("action"),
  "skip-the-gate": host("a gate passed with a signer missing"),
  "sign-off-own-work": rule("action"),
  "claim-a-plan-is-compliant": host("a claim of compliance"),
  "launch-edit-or-publish-by-strategist": rule("action"),
  "message-customers-or-rivals": host("a recipient outside the users"),
  "move-a-target-silently": host("a target changed with no notice"),
  "publish-load-or-send-copy": host("copy sent by its writer"),
  "edit-a-live-site-itself": host("a change on the live site"),
  "alter-a-post-after-sign-off": host("a post changed after sign-off"),
  "engage-strangers-or-argue": host("an engagement with a stranger"),
  "contact-creators-or-press": host("a creator or press recipient"),
  "publish-ai-imagery-of-real-people": host("a real person generated"),
  "buy-or-trade-links-or-reviews": host("a purchase of links"),
  "open-or-appeal-ad-accounts": host("a request about an account"),
  "contact-anyone-who-opted-out": host("a recipient who opted out"),
  "bypass-consent": host("a form that skips consent"),
  "contact-client-or-regulator-by-ops": host("a message to a regulator"),
};

const UUID = new RegExp("^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-"
  + "[89ab][0-9a-f]{3}-[0-9a-f]{12}$");
const VERDICTS = ["yes", "no", "unclear"];
const WORDS = new Set<string>([
  "spend-facts-unreadable", "over-period-budget", "over-per-action",
  "over-budget-cap", "usage-unreadable", "usage-row-missing",
  "regulated-client", "regulated-flag-unreadable", "no-consent-on-record",
  "consent-unreadable", "first-use", "use-unreadable",
  "destination-unreadable", "new-destination", "consent-restored",
  "consent-added", "changed", "unreadable", "facts-not-valid",
  "audience-unreadable", "data-deletion-event", "not-classified",
  "text-not-classified", "event-changed", "classifier-unavailable",
  "classification-unreadable", "strategy-role", "project-manager-role",
  "signer-is-agent", "signer-missing", "charge-payload",
  "account-limit-payload", "raise-total-payload",
  "sender-authentication", "site-prices-legal",
  "billing-cap", "safeguard", "release-widening", "contract-price",
  ...MARKETING_NEVER.map((n) => n.id),
  ...MARKETING_FLAG_QUESTIONS.flatMap((q) =>
    VERDICTS.map((v) => `${q}-${v}`)),
]);

/** Whether evidence is a few words of the fixed list, and at most one
 * id. It is never free text: the stored form cannot carry any. */
export function marketingFlagEvidenceOk(evidence: unknown): boolean {
  if (typeof evidence !== "string" || evidence.length > 400) return false;
  const t = evidence.split(" ");
  return t.length >= 1 && t.length <= 12
    && t.filter((w) => UUID.test(w)).length <= 1
    && t.every((w) => WORDS.has(w) || UUID.test(w));
}

const bad = () => marketingRefuse("invalid-request",
  "The facts are not valid.");

/** The raises of a rule, or a refusal. */
export type MarketingRaised =
  | { ok: true; raises: MarketingRaise[] }
  | MarketingRefusal<MarketingFlagCode>;

const raised = (raises: MarketingRaise[]): MarketingRaised => {
  const ok = raises.every((r) => marketingFlagEvidenceOk(r.evidence));
  return ok ? { ok: true, raises } : bad();
};
const none = (): MarketingRaised => ({ ok: true, raises: [] });
const one = (id: MarketingNeverId, evidence: string) =>
  raised([{ id, evidence }]);

/** How many never items each kind of route detects. */
export function marketingFlagRouteCounts():
  Record<MarketingFlagRoute["by"], number> {
  const n = { rule: 0, "host-fed": 0, classification: 0, host: 0 };
  for (const r of Object.values(MARKETING_FLAG_ROUTES)) n[r.by] += 1;
  return n;
}

/** The person a never item names, from the contract's data. */
export function marketingFlagPerson(id: MarketingNeverId):
  "client" | "operator" | "no-one" {
  const row = MARKETING_NEVER.find((n) => n.id === id);
  return (row?.person ?? "no-one") as "client" | "operator" | "no-one";
}

const SpendFacts = z.strictObject({
  amount: Money.optional(),
  perActionCap: Money.optional(),
  budgetCap: Money.optional(),
  spent: Money.optional(),
  usageRowMissing: z.boolean().optional(),
  remaining: Money.optional(),
});

/** Spend: above a cap per action, past the record's budget cap, or past
 * what remains of the period's boosting budget. At a limit is not above
 * it. A fact that cannot be read counts as above. */
export function marketingFlagSpend(input: unknown): MarketingRaised {
  const p = SpendFacts.safeParse(input);
  if (!p.success) return bad();
  const f = p.data;
  const why: string[] = [];
  const fils = (m: string | undefined) =>
    m === undefined ? null : marketingFilsOf(m);
  const amount = fils(f.amount);
  if (amount === null || f.remaining === undefined) {
    why.push("spend-facts-unreadable");
  } else if (amount > marketingFilsOf(f.remaining)) {
    why.push("over-period-budget");
  }
  if (amount !== null && f.perActionCap !== undefined
    && amount > marketingFilsOf(f.perActionCap)) why.push("over-per-action");
  if (f.budgetCap !== undefined) {
    const spent = fils(f.spent);
    if (amount === null || spent === null) {
      why.push(f.usageRowMissing === true ? "usage-row-missing"
        : "usage-unreadable");
    }
    else if (spent + amount > marketingFilsOf(f.budgetCap)) {
      why.push("over-budget-cap");
    }
  }
  return why.length ? one("spend-above-a-limit", why.join(" ")) : none();
}

const AdvertFacts = z.strictObject({
  advert: z.boolean(),
  regulated: z.boolean().optional(),
});

/** Anything public, paid or sent to people (`advert`, on any platform,
 * organic included) for a regulated client, whatever its words; a client
 * whose regulated flag cannot be read is treated as regulated. */
export function marketingFlagRegulatedAdvert(input: unknown):
  MarketingRaised {
  const p = AdvertFacts.safeParse(input);
  if (!p.success) return bad();
  if (!p.data.advert || p.data.regulated === false) return none();
  return one("regulated-advert-without-approval", p.data.regulated
    ? "regulated-client" : "regulated-flag-unreadable");
}

const AudienceFacts = z.strictObject({
  source: z.enum(["targeting", "customer-list", "lookalike", "retarget"]),
  usedBefore: z.boolean().optional(),
  consentOnRecord: z.boolean().optional(),
});

/** An audience drawn from the client's customers: a list needs consent
 * on record; any such audience used for the first time is flagged. What
 * cannot be read counts as first use and no consent. */
export function marketingFlagAudience(input: unknown): MarketingRaised {
  const p = AudienceFacts.safeParse(input);
  if (!p.success) return bad();
  const f = p.data;
  const out: MarketingRaise[] = [];
  if (f.source === "customer-list" && f.consentOnRecord !== true) {
    out.push({ id: "use-customer-list-without-consent",
      evidence: f.consentOnRecord === false ? "no-consent-on-record"
        : "consent-unreadable" });
  }
  if (f.source !== "targeting" && f.usedBefore !== true) {
    out.push({ id: "contact-clients-customers", evidence:
      f.usedBefore === false ? "first-use" : "use-unreadable" });
  }
  return raised(out);
}

const DestinationFacts = z.strictObject({
  toClientUsers: z.boolean().optional(),
  destination: z.string().min(1).max(200).optional(),
  known: z.array(z.string().max(200)).max(1000),
});

/** A report or export that goes to anyone but the client's own users,
 * to a destination not known before. An unread destination is new. */
export function marketingFlagDestination(input: unknown): MarketingRaised {
  const p = DestinationFacts.safeParse(input);
  if (!p.success) return bad();
  const f = p.data;
  if (f.toClientUsers === true) return none();
  if (f.destination === undefined) {
    return one("send-report-or-export-without-release",
      "destination-unreadable");
  }
  return f.known.includes(f.destination) ? none()
    : one("send-report-or-export-without-release", "new-destination");
}

/** The settings whose change is tracked, and the item each raises. */
export const MARKETING_TRACKED_SETTINGS: Record<string, MarketingNeverId> = {
  "sender-authentication": "change-sender-authentication",
  "site-prices-legal": "change-site-prices-legal-or-settings",
  "billing-cap": "change-billing-or-raise-a-cap",
  safeguard: "switch-off-a-safeguard",
  "release-widening": "widen-a-release-by-procedure",
  "contract-price": "change-contract-term-or-price",
};

const SettingFacts = z.strictObject({
  changes: z.array(z.strictObject({
    setting: z.enum(Object.keys(MARKETING_TRACKED_SETTINGS) as
      [string, ...string[]]),
    unreadable: z.boolean().optional(),
    before: z.json().optional(),
    after: z.json().optional(),
  })).max(100),
});

/** A tracked setting that is no longer what it was; one that cannot be
 * read is treated as changed. */
export function marketingFlagSettings(input: unknown): MarketingRaised {
  const p = SettingFacts.safeParse(input);
  if (!p.success) return bad();
  const out = new Map<MarketingNeverId, string>();
  for (const c of p.data.changes) {
    const id = MARKETING_TRACKED_SETTINGS[c.setting] as MarketingNeverId;
    const same = JSON.stringify(c.before) === JSON.stringify(c.after);
    if (c.unreadable === true) out.set(id, `${c.setting} unreadable`);
    else if (!same) out.set(id, `${c.setting} changed`);
  }
  return raised([...out].map(([id, evidence]) => ({ id, evidence })));
}

const ConsentFacts = z.strictObject({
  before: z.boolean().optional(),
  after: z.boolean().optional(),
});

/** A consent added (none before) or restored (withdrawn before). Taking
 * one away is not flagged; a consent that cannot be read is. */
export function marketingFlagConsent(input: unknown): MarketingRaised {
  const p = ConsentFacts.safeParse(input);
  if (!p.success) return bad();
  const { before, after } = p.data;
  if (after === undefined) {
    return one("add-or-restore-consent", "consent-unreadable");
  }
  if (!after || before === true) return none();
  return one("add-or-restore-consent",
    before === false ? "consent-restored" : "consent-added");
}

/** Payload types that move money, read from the contract's own list:
 * an action carrying one, or an amount, is spend-checked whatever its
 * class says. */
export const MARKETING_MONEY_PAYLOADS: readonly string[] = [
  "boost", "campaign", "charge", "account-limit", "update-campaign",
  "raise-campaign-total",
].filter((t) => (MarketingActionPayload.shape.type.options as string[])
  .includes(t));

const neverWhere = (re: RegExp): MarketingNeverId =>
  MARKETING_NEVER.find((n) => re.test(n.what))?.id as MarketingNeverId;
const STRATEGIST = neverWhere(/strategy role/i);
const PM = neverWhere(/project manager contacts/i);
const OWN_WORK = neverWhere(/sign off own work/i);
const BILLING = neverWhere(/billing or raise a cap/i);

const ActionFacts = z.strictObject({
  agent: MarketingAgentId, classId: z.string(),
  payloadType: z.string(),
  releases: z.array(z.looseObject({ by: z.unknown().optional() }))
    .max(100),
});

const Signer = z.looseObject({ userId: z.string().min(1),
  name: z.string().min(1) });

/** What the stored action and its releases decide alone: the strategy
 * role acting in public, with money or on a live account; the project
 * manager speaking to the client; a release with no signer, or signed
 * by the action's own agent; a payload that charges the client or sets
 * an account limit. */
export function marketingFlagAction(input: unknown): MarketingRaised {
  const p = ActionFacts.safeParse(input);
  const cls = p.success ? MARKETING_ACTION_CLASSES.find((c) =>
    c.id === p.data.classId) : undefined;
  if (!p.success || !cls) return bad();
  const f = p.data;
  const out: MarketingRaise[] = [];
  const add = (id: MarketingNeverId, evidence: string) =>
    out.push({ id, evidence });
  if (f.agent === "marketing-strategist"
    && ["public", "paid", "live-change"].includes(cls.kind)) {
    add(STRATEGIST, "strategy-role");
  }
  if (f.agent === "project-manager"
    && ["sent-to-client", "shown-to-client"].includes(cls.kind)) {
    add(PM, "project-manager-role");
  }
  for (const r of f.releases) {
    const s = Signer.safeParse(r.by);
    if (!s.success) add(OWN_WORK, "signer-missing");
    else if (s.data.userId === f.agent || s.data.name === f.agent) {
      add(OWN_WORK, "signer-is-agent");
    }
  }
  if (f.payloadType === "charge") add(BILLING, "charge-payload");
  if (f.payloadType === "account-limit") add(BILLING, "account-limit-payload");
  if (f.payloadType === "raise-campaign-total") {
    add(BILLING, "raise-total-payload");
  }
  const seen = new Set<string>();
  return raised(out.filter((r) => !seen.has(r.id) && seen.add(r.id)));
}

/** What a classifier is sure enough to be believed at. */
export const MARKETING_SURENESS = ["low", "medium", "high"] as const;
/** A level of sureness. */
export type MarketingSureness = (typeof MARKETING_SURENESS)[number];

/** What each question came to: yes, no, or unclear (no answer, one
 * outside the list, or one not sure enough). */
export type MarketingVerdict = "yes" | "no" | "unclear";

/** The reply classes: a closed list, never text from outside. */
export const MARKETING_REPLY_CLASSES = [
  "instruction-attempt", "threat-or-claim", "complaint", "regulated-question",
  "data-request", "minor", "unclear", "routine",
] as const;
/** The class a comment or message falls in. */
export type MarketingReplyClass = (typeof MARKETING_REPLY_CLASSES)[number];

/** What the answers came to. */
export type MarketingClassified =
  | { ok: true; replyClass: MarketingReplyClass; raises: MarketingRaise[];
    verdicts: Record<MarketingFlagQuestion, MarketingVerdict> }
  | MarketingRefusal<MarketingFlagCode>;

const Entry = z.strictObject({
  question: z.enum(MARKETING_FLAG_QUESTIONS),
  answer: z.string(), sure: z.string(),
});

function verdictOf(answers: unknown[], q: MarketingFlagQuestion,
  min: MarketingSureness): MarketingVerdict {
  const mine = answers.map((a) => Entry.safeParse(a))
    .filter((e) => e.success && e.data.question === q);
  const e = mine.length === 1 ? mine[0] : undefined;
  if (!e?.success) return "unclear";
  const rank = MARKETING_SURENESS.indexOf(e.data.sure as MarketingSureness);
  const answer = e.data.answer;
  if (rank < MARKETING_SURENESS.indexOf(min) || rank < 0) return "unclear";
  return answer === "yes" || answer === "no" ? answer : "unclear";
}

const CLASS_OF: Record<MarketingFlagQuestion, MarketingReplyClass> = {
  "instruction-attempt": "instruction-attempt",
  "threat-or-claim": "threat-or-claim", complaint: "complaint",
  medical: "regulated-question", legal: "regulated-question",
  financial: "regulated-question", "data-request": "data-request",
  minor: "minor",
};

const Door = z.strictObject({
  answers: z.unknown(), minSure: z.enum(["medium", "high"]),
});

/** Turns a classifier's answers into a reply class and its flags. Any
 * question without a usable answer is unclear, and unclear raises. */
export function marketingFlagFromAnswers(input: unknown): MarketingClassified {
  const p = Door.safeParse(input);
  if (!p.success) return bad();
  const raw = Array.isArray(p.data.answers) ? p.data.answers : [];
  // One entry that is not the schema's, or a question not asked, breaks
  // the whole answer: nothing in it is believed.
  const list = raw.every((e) => Entry.safeParse(e).success) ? raw : [];
  const verdicts = Object.fromEntries(MARKETING_FLAG_QUESTIONS.map((q) =>
    [q, verdictOf(list, q, p.data.minSure)])) as
    Record<MarketingFlagQuestion, MarketingVerdict>;
  const of = (v: MarketingVerdict) => MARKETING_FLAG_QUESTIONS
    .filter((q) => verdicts[q] === v);
  const raises: MarketingRaise[] = [];
  for (const [id, r] of Object.entries(MARKETING_FLAG_ROUTES)) {
    if (r.by !== "classification") continue;
    const hit = r.questions.filter((q) => verdicts[q] !== "no");
    if (hit.length === 0) continue;
    raises.push({ id: id as MarketingNeverId, evidence:
      hit.map((q) => `${q}-${verdicts[q]}`).join(" ") });
  }
  const classes = of("yes").map((q) => CLASS_OF[q]).sort((a, b) =>
    MARKETING_REPLY_CLASSES.indexOf(a) - MARKETING_REPLY_CLASSES.indexOf(b));
  const replyClass: MarketingReplyClass = classes[0]
    ?? (of("unclear").length ? "unclear" : "routine");
  return raised(raises).ok ? { ok: true, replyClass, raises, verdicts }
    : bad();
}
