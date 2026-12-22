// The rules that raise the never-automatic flags: pure functions on
// facts and on a classifier's fixed answers. The flagger service
// gathers the facts and stores the flags; nothing here reads a store,
// a clock or a word of outside text. The routes, the evidence and the
// stored-action rule are in their own files, re-exported here.
import { z } from "zod";
import { Money, MARKETING_RUNAWAY_ITEMS } from "@payroll/contract";
import type { MarketingNeverId } from "@payroll/contract";
import { marketingRefuse } from "./common";
import type { MarketingRefusal } from "./common";
import { marketingFilsOf } from "./spend";
import {
  marketingFlagBad, marketingFlagNone, marketingFlagOne,
  marketingFlagRaised,
} from "./flags-evidence";
import type { MarketingRaised } from "./flags-evidence";
import {
  MARKETING_FLAG_QUESTIONS, MARKETING_FLAG_ROUTES,
} from "./flags-routes";
import type {
  MarketingFlagCode, MarketingFlagQuestion, MarketingRaise,
} from "./flags-routes";

export * from "./flags-routes";
export * from "./flags-evidence";
export * from "./flags-action";

const bad = marketingFlagBad;
const none = marketingFlagNone;
const one = marketingFlagOne;
const raised = marketingFlagRaised;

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
  destination: z.string().min(1).max(MARKETING_RUNAWAY_ITEMS).optional(),
  // bound: id: each entry is a name
  known: z.array(z.string().max(200)).max(MARKETING_RUNAWAY_ITEMS),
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
  })).max(MARKETING_RUNAWAY_ITEMS),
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

