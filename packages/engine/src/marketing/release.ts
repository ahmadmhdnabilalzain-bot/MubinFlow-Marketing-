import { z } from "zod";
import {
  IsoDate,
  MARKETING_ACTION_CLASSES,
  MARKETING_NEVER,
  MarketingAgentId,
  MarketingNeverId,
  MarketingPlatformId,
  MarketingStandingUsage,
  Money,
  text,
} from "@payroll/contract";
import type {
  MarketingActionClassId,
  MarketingReleasePerson,
  MarketingStandingRelease,
} from "@payroll/contract";
import { marketingRefuse } from "./common";
import type { MarketingRefusal } from "./common";
import { MARKETING_FIT_CODES, marketingRecordFits } from "./standing-cover";
import type { MarketingActionClass } from "./standing-cover";

/** Every reason an action needs a person, or is not the agent's. */
export const MARKETING_RELEASE_CODES = [
  "invalid-request",
  "unknown-class",
  "not-in-product",
  "not-owner",
  "never-automatic",
  "flagged",
  "platform-hold",
  "replies-not-agents",
  "arabic-check",
  "total-not-enforced",
  "needs-person",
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
  totalEnforced?: boolean;
  arabic?: boolean;
  arabicCheck?: boolean;
  clientReleasedPiece?: boolean;
};

/** Where a person's name came from: the item, the class, the rule. */
export type MarketingPersonSource = "never" | "class" | "platform" | "arabic";

/** A refusal; a person who could release it, when one could. */
export type MarketingActionRefusal = MarketingRefusal<MarketingReleaseCode>
  & { persons?: readonly MarketingReleasePerson[];
    source?: MarketingPersonSource };

/** Allowed, and on what basis; or why a person must release it. */
export type MarketingActionDecision =
  | { ok: true; basis: "alone" | "standing" | "protective" }
  | MarketingActionRefusal;

const Level = z.union([z.literal(0), z.literal(1), z.literal(2)]);
const RecordLevel = z.union([z.literal(1), z.literal(2)]);

/** The parts of a standing-release record the rules read. */
const RecordShape = z.object({
  id: text(1, 80),
  kind: z.string(),
  client: text(1, 120),
  owner: z.string(),
  status: z.enum(["active", "ended", "revoked"]),
  start: IsoDate,
  end: IsoDate,
  level: RecordLevel,
  states: z.record(z.string(), z.string()).optional(),
  limits: z.object({
    budgetCap: Money.optional(),
    perActionCap: Money.optional(),
    perDay: z.number().int().min(1).optional(),
  }).optional(),
});

const RequestShape = z.object({
  action: z.string(),
  agent: MarketingAgentId,
  client: text(1, 120),
  level: Level,
  today: IsoDate,
  amount: Money.optional(),
  record: RecordShape.optional(),
  flags: z.array(MarketingNeverId),
  platform: MarketingPlatformId.optional(),
  item: text(1, 200).optional(),
  replies: z.enum(["client", "agents"]).nullable().optional(),
  usage: MarketingStandingUsage.optional(),
  holds: z.array(MarketingPlatformId).optional(),
  totalEnforced: z.boolean().optional(),
  arabic: z.boolean().optional(),
  arabicCheck: z.boolean().optional(),
  clientReleasedPiece: z.boolean().optional(),
});
type Request = z.infer<typeof RequestShape>;
type Refusal = MarketingActionRefusal;

const no = (code: MarketingReleaseCode, message: string): Refusal =>
  marketingRefuse(code, message);

/** The codes a person's release of the exact action can answer. */
const PERSON_CODES: readonly MarketingReleaseCode[] = [
  "flagged", "platform-hold", "arabic-check", "total-not-enforced",
  "needs-person", "no-record", "record-wrong-kind", "record-wrong-client",
  "record-wrong-owner", "record-not-active", "record-out-of-dates",
  "record-level-too-high", "record-wrong-platform", "record-wrong-item",
];

/** True when a person's release can answer a refusal with this code. */
export function marketingAsksPerson(code: MarketingReleaseCode): boolean {
  return PERSON_CODES.includes(code);
}

const classPerson = (c: MarketingActionClass): MarketingReleasePerson =>
  c.person ?? "client";

function ask(code: MarketingReleaseCode, message: string,
  persons: readonly MarketingReleasePerson[],
  source: MarketingPersonSource): Refusal {
  return { ...no(code, message), persons, source };
}

function cellOf(c: MarketingActionClass, level: 0 | 1 | 2) {
  return level === 0 ? c.level0 : level === 1 ? c.level1 : c.level2;
}

const isReply = (c: MarketingActionClass) =>
  (c.kind === "public" || c.kind === "live-change")
  && /reply|moderate/.test(c.id);

function flagRefusal(c: MarketingActionClass, r: Request): Refusal | null {
  const persons: MarketingReleasePerson[] = [];
  for (const f of r.flags) {
    const p = MARKETING_NEVER.find((n) => n.id === f)?.person ?? "no-one";
    if (p === "no-one") {
      return no("never-automatic", `${f} is never done, by anyone.`);
    }
    if (!persons.includes(p)) persons.push(p);
  }
  if (persons.length > 0) {
    return ask("flagged", `A person decides: ${r.flags.join(", ")}.`,
      persons, "never");
  }
  if (c.kind === "public" && r.platform !== undefined
    && r.holds?.includes(r.platform)) {
    return ask("platform-hold", "The platform asks the holder to confirm.",
      [classPerson(c)], "platform");
  }
  return null;
}

function arabicRefusal(c: MarketingActionClass, r: Request): Refusal | null {
  const outward = c.kind === "public" || c.kind === "paid";
  if (!outward || r.arabic !== true || r.arabicCheck === false
    || r.clientReleasedPiece === true) return null;
  return ask("arabic-check", "The client sees a piece with Arabic first.",
    ["client"], "arabic");
}

function standing(c: MarketingActionClass, r: Request): Refusal | null {
  if (c.kind === "paid" && r.totalEnforced !== true) {
    return ask("total-not-enforced",
      "A paid action here asks the client: the total is not enforced.",
      [classPerson(c)], "class");
  }
  const bad = marketingRecordFits({ cls: c, ...r, record: r.record });
  if (!bad) return null;
  return marketingAsksPerson(bad.code)
    ? { ...bad, persons: [classPerson(c)], source: "class" } : bad;
}

function gates(c: MarketingActionClass, r: Request): Refusal | null {
  if (!c.inProduct) {
    return no("not-in-product", "This class of action is not in the product.");
  }
  if (c.owner !== "all" && c.owner !== r.agent) {
    return no("not-owner", "The action is another role's.");
  }
  return null;
}

/** Decides who may take an outward action: the agent, or a person. */
export function marketingDecideAction(
  input: MarketingActionRequest,
): MarketingActionDecision {
  const parsed = RequestShape.safeParse(input);
  if (!parsed.success) {
    return no("invalid-request", "The request is not valid.");
  }
  const r = parsed.data;
  const c = MARKETING_ACTION_CLASSES.find((x) => x.id === r.action);
  if (!c) return no("unknown-class", "No such class of action exists.");
  const early = gates(c, r);
  if (early) return early;
  if (c.kind === "protective") return { ok: true, basis: "protective" };
  const flag = flagRefusal(c, r);
  if (flag) return flag;
  if (isReply(c) && r.replies !== "agents") {
    return no("replies-not-agents", "The client handles replies.");
  }
  const arabic = arabicRefusal(c, r);
  if (arabic) return arabic;
  const cell = cellOf(c, r.level);
  if (cell === "alone") return { ok: true, basis: "alone" };
  if (cell === "person") {
    return ask("needs-person", "A person releases this at this level.",
      [classPerson(c)], "class");
  }
  return standing(c, r) ?? { ok: true, basis: "standing" };
}
