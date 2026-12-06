import { z } from "zod";
import {
  IsoDate,
  MARKETING_ACTION_CLASSES,
  MARKETING_CLASS_PAYLOADS,
  MARKETING_NEVER,
  MARKETING_PAYLOAD_OPERATION,
  MarketingActionPayloadType,
  MarketingAgentId,
  MarketingClientId,
  MarketingNeverId,
  MarketingPlatformId,
  MarketingStandingRelease as StandingRecord,
  MarketingStandingUsage,
  Money,
  text,
} from "@payroll/contract";
import type {
  MarketingActionClassId,
  MarketingReleasePerson,
  MarketingStandingRelease,
} from "@payroll/contract";
import { MarketingSpendFactsShape, marketingSpendCheck } from "./spend";
import type { MarketingSpendFacts } from "./spend";
import { marketingRefuse } from "./common";
import type { MarketingRefusal } from "./common";
import {
  MARKETING_FIT_CODES,
  MARKETING_ITEM_WORDS,
  MARKETING_PLATFORM_WORDS,
  marketingKindStates,
  marketingRecordFits,
} from "./standing-cover";
import type { MarketingActionClass } from "./standing-cover";

/** Every reason an action needs a person, or is not the agent's. */
export const MARKETING_RELEASE_CODES = [
  "unknown-class",
  "not-in-product",
  "not-owner",
  "never-automatic",
  "flagged",
  "platform-hold",
  "replies-not-agents",
  "arabic-check",
  "attention-hold",
  "total-not-enforced",
  "needs-person",
  "policy-fault",
  "above-budget",
  ...MARKETING_FIT_CODES,
] as const;
/** A reason an action needs a person or is not the agent's. */
export type MarketingReleaseCode = (typeof MARKETING_RELEASE_CODES)[number];

/** What an agent asks to do, and what the host knows about it. */
export type MarketingActionRequest = {
  action: MarketingActionClassId;
  agent: MarketingAgentId;
  client: string;
  level: 0 | 1 | 2;
  today: string;
  amount?: string;
  record?: MarketingStandingRelease;
  flags: readonly MarketingNeverId[];
  platform?: MarketingPlatformId;
  item?: string;
  replies?: "client" | "agents" | null;
  usage?: MarketingStandingUsage;
  holds?: readonly MarketingPlatformId[];
  /** What the action carries: a reply or a moderation is refused while
   * the client handles replies, whatever its class. */
  payloadType?: MarketingActionPayloadType;
  totalEnforced?: boolean;
  spend?: MarketingSpendFacts;
  arabic?: boolean;
  arabicCheck?: boolean;
  /** The viewer found a problem with one of the three attention
   * questions on the piece's latest final, called it not applicable or
   * did not answer. Only a later final that is clear lifts it. */
  attentionHold?: boolean;
  clientReleasedPiece?: boolean;
};

/** Where a person's name came from: the item, the class, the rule. */
export type MarketingPersonSource = "never" | "class" | "platform" | "arabic"
  | "attention";

/** A refusal; a person who could release it, when one could. */
export type MarketingActionRefusal = MarketingRefusal<MarketingReleaseCode>
  & { persons?: readonly MarketingReleasePerson[];
    source?: MarketingPersonSource };

/** Allowed, and on what basis; or why a person must release it. */
export type MarketingActionDecision =
  | { ok: true; basis: "alone" | "standing" | "protective" }
  | MarketingActionRefusal;

const Level = z.union([z.literal(0), z.literal(1), z.literal(2)]);

const RequestShape = z.object({
  action: z.string(),
  agent: MarketingAgentId,
  client: MarketingClientId,
  level: Level,
  today: IsoDate,
  amount: Money.optional(),
  record: StandingRecord.optional(),
  flags: z.array(MarketingNeverId),
  platform: MarketingPlatformId.optional(),
  item: text(1, 200).optional(),
  replies: z.enum(["client", "agents"]).nullable().optional(),
  usage: MarketingStandingUsage.optional(),
  holds: z.array(MarketingPlatformId).optional(),
  payloadType: MarketingActionPayloadType.optional(),
  totalEnforced: z.boolean().optional(),
  spend: MarketingSpendFactsShape.optional(),
  arabic: z.boolean().optional(),
  arabicCheck: z.boolean().optional(),
  attentionHold: z.boolean().optional(),
  clientReleasedPiece: z.boolean().optional(),
});
type Request = z.infer<typeof RequestShape>;
type Refusal = MarketingActionRefusal;

const no = (code: MarketingReleaseCode, message: string): Refusal =>
  marketingRefuse(code, message);

/** The codes a person's release of the exact action can answer. */
const PERSON_CODES: readonly MarketingReleaseCode[] = [
  "flagged", "platform-hold", "arabic-check", "attention-hold",
  "total-not-enforced",
  "needs-person", "no-record", "record-wrong-kind", "record-wrong-client",
  "record-wrong-owner", "record-not-active", "record-out-of-dates",
  "record-level-too-high", "record-wrong-platform", "record-wrong-item",
  "record-states-nothing",
];

/** True when a person's release can answer a refusal with this code. */
export function marketingAsksPerson(code: MarketingReleaseCode): boolean {
  return PERSON_CODES.includes(code);
}

const classPerson = (c: MarketingActionClass): MarketingReleasePerson =>
  c.person ?? "client";

/** One reason an action needs a person, and which person. */
type Reason = { code: MarketingReleaseCode; person: MarketingReleasePerson;
  source: MarketingPersonSource; message: string };

function cellOf(c: MarketingActionClass, level: 0 | 1 | 2) {
  return level === 0 ? c.level0 : level === 1 ? c.level1 : c.level2;
}

/** The ids of the classes that send a reply or moderate a comment: the
 * replies setting governs them. A test checks the list against the
 * data, so a rename there fails it instead of dropping the rule. */
export const MARKETING_REPLY_CLASS_IDS: readonly string[] = [
  "send-reply-in-listed-classes",
  "send-reply-outside-listed-classes",
  "moderate-comment-in-listed-classes",
];
const REPLYING: readonly string[] = ["reply", "moderate"];
const OPERATIONS = MARKETING_PAYLOAD_OPERATION as Record<string,
  string | null>;
const replyingType = (t: string) => REPLYING.includes(
  Object.hasOwn(OPERATIONS, t) ? OPERATIONS[t] ?? "" : "");

/** True when an action replies or moderates: its payload type maps to
 * that operation; or its class is one of `MARKETING_REPLY_CLASS_IDS`;
 * or, when no payload type is given, the contract's map lets its class
 * carry one (the cautious answer). Anything that is not a string is
 * taken as replying, the cautious answer too. */
export function marketingIsReplying(classId: string,
  payloadType?: string): boolean {
  if (typeof classId !== "string"
    || (payloadType !== undefined && typeof payloadType !== "string")) {
    return true;
  }
  if (payloadType !== undefined && replyingType(payloadType)) return true;
  if (MARKETING_REPLY_CLASS_IDS.includes(classId)) return true;
  const own = MARKETING_CLASS_PAYLOADS as Record<string,
    readonly { payload: string }[] | undefined>;
  const map = Object.hasOwn(own, classId) ? own[classId] ?? [] : [];
  return payloadType === undefined
    && map.some((x) => replyingType(x.payload));
}
const isReply = (c: MarketingActionClass,
  r: { payloadType?: string | undefined }) =>
  marketingIsReplying(c.id, r.payloadType);
const HARD = ["public", "paid", "sent-to-people", "live-change"];
const OUTWARD = ["public", "paid"];

/** Every reason, flag, hold, Arabic rule, cell, total, that asks. */
function reasons(c: MarketingActionClass, r: Request, cell: string):
  Reason[] {
  const out: Reason[] = [];
  const add = (code: MarketingReleaseCode, person: MarketingReleasePerson,
    source: MarketingPersonSource, message: string) =>
    out.push({ code, person, source, message });
  for (const f of r.flags) {
    const p = MARKETING_NEVER.find((n) => n.id === f)?.person;
    if (p === "client" || p === "operator") {
      add("flagged", p, "never", `A person decides: ${f}.`);
    }
  }
  if (OUTWARD.includes(c.kind) && r.platform !== undefined
    && r.holds?.includes(r.platform)) {
    add("platform-hold", classPerson(c), "platform",
      "The platform asks the holder to confirm.");
  }
  if (OUTWARD.includes(c.kind) && r.arabic === true
    && r.arabicCheck !== false && r.clientReleasedPiece !== true) {
    add("arabic-check", "client", "arabic",
      "The client sees a piece with Arabic first.");
  }
  if (OUTWARD.includes(c.kind) && r.attentionHold === true) {
    add("attention-hold", "client", "attention",
      "The viewer found a problem with the first two seconds, or did "
      + "not answer: a person decides, and only a later final that is "
      + "clear lifts it.");
  }
  if (c.kind === "paid" && r.totalEnforced !== true) {
    add("total-not-enforced", "client", "class",
      "A paid action here asks the client: the total is not enforced.");
  }
  if (cell === "person") {
    add("needs-person", classPerson(c), "class",
      "A person releases this at this level.");
  }
  return out;
}

function asking(list: Reason[]): Refusal {
  const persons = [...new Set(list.map((x) => x.person))];
  return { ...marketingRefuse(list[0]!.code, list[0]!.message), persons,
    source: list[0]!.source };
}

/** A public or paid class whose standing kind must state no platform
 * or no item is a fault in the data: nothing could be matched. */
function lacksWords(c: MarketingActionClass): boolean {
  return (c.kind === "public" || c.kind === "paid")
    && (!marketingKindStates(c.standing, MARKETING_PLATFORM_WORDS)
      || !marketingKindStates(c.standing, MARKETING_ITEM_WORDS));
}

function gates(c: MarketingActionClass, r: Request): Refusal | null {
  const no = (code: MarketingReleaseCode, m: string) =>
    marketingRefuse(code, m);
  if (!c.inProduct) {
    return no("not-in-product", "This class of action is not in the product.");
  }
  if (c.owner !== "all" && c.owner !== r.agent) {
    return no("not-owner", "The action is another role's.");
  }
  if (c.kind === "protective") return null;
  if (HARD.includes(c.kind) && [c.level0, c.level1, c.level2]
    .includes("alone")) {
    return no("policy-fault", "A class of this kind is never alone.");
  }
  const outward = OUTWARD.includes(c.kind);
  if ((outward && (r.arabic === undefined || r.holds === undefined))
    || (c.kind === "paid" && r.spend === undefined)) {
    return no("invalid-request", "The request leaves out a fact it needs.");
  }
  if (r.flags.some((f) => MARKETING_NEVER.find((n) => n.id === f)
    ?.person === "no-one")) {
    return no("never-automatic", "A flag raised is never done, by anyone.");
  }
  return isReply(c, r) && r.replies !== "agents"
    ? no("replies-not-agents", "The client handles replies.") : null;
}

function standing(c: MarketingActionClass, r: Request): Refusal | null {
  const bad = marketingRecordFits({ cls: c, ...r, record: r.record });
  if (bad) {
    return marketingAsksPerson(bad.code)
      ? { ...bad, persons: [classPerson(c)], source: "class" } : bad;
  }
  if (c.kind !== "paid") return null;
  const spend = marketingSpendCheck({ ...r.spend as MarketingSpendFacts,
    amount: r.amount ?? "0.00" });
  return spend.ok ? null : marketingRefuse("above-budget", spend.message);
}

/** Decides who may take an outward action: the agent, or a person.
 *
 * The persons an action needs are the union of every reason that asks
 * for one (each flag's person, a platform hold, the Arabic rule, a
 * person cell, an unenforced total); a release carries it out only
 * when each of those persons has released it. A reply class is
 * refused outright, whatever a person says, while the client handles
 * replies. A paid action also passes the spend check against the
 * period's boosting budget and what is committed (`spend`, required
 * for a paid class). Judge one action at a time: the host writes the
 * usage of the record before judging the next, or uses the batch
 * functions, which do so. */
export function marketingDecideAction(
  input: MarketingActionRequest,
): MarketingActionDecision {
  const parsed = RequestShape.safeParse(input);
  if (!parsed.success) {
    return marketingRefuse("invalid-request", "The request is not valid.");
  }
  const r = parsed.data;
  const c = MARKETING_ACTION_CLASSES.find((x) => x.id === r.action);
  if (!c) return marketingRefuse("unknown-class", "No such class exists.");
  const early = gates(c, r);
  if (early) return early;
  if (c.kind === "protective") return { ok: true, basis: "protective" };
  const cell = cellOf(c, r.level);
  if (cell === "standing" && lacksWords(c)) {
    return marketingRefuse("policy-fault",
      "The standing kind of this class states no platform or no item.");
  }
  const why = reasons(c, r, cell);
  if (why.length > 0) return asking(why);
  if (cell === "alone") return { ok: true, basis: "alone" };
  return standing(c, r) ?? { ok: true, basis: "standing" };
}
