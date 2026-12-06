import { z } from "zod";
import {
  IsoDate,
  MARKETING_ACTION_CLASSES,
  MarketingAgentId,
  MarketingNeverId,
  Money,
  text,
} from "@payroll/contract";
import type {
  MarketingActionClassId,
  MarketingStandingRelease,
} from "@payroll/contract";
import { marketingRefuse } from "./common";
import type { MarketingRefusal } from "./common";

/** Every reason an action needs a person, or is not the agent's. */
export const MARKETING_RELEASE_CODES = [
  "invalid-request",
  "unknown-class",
  "not-owner",
  "flagged",
  "needs-person",
  "no-record",
  "record-wrong-kind",
  "record-wrong-client",
  "record-wrong-owner",
  "record-not-active",
  "record-out-of-dates",
  "record-level-too-high",
  "amount-missing",
  "spend-above-limit",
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
};

/** Allowed, and on what basis; or why a person must release it. */
export type MarketingActionDecision =
  | { ok: true; basis: "alone" | "standing" | "protective" }
  | MarketingRefusal<MarketingReleaseCode>;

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
  limits: z.object({
    budgetCap: Money.optional(),
    perActionCap: Money.optional(),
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
});

type Class = (typeof MARKETING_ACTION_CLASSES)[number];
type Request = z.infer<typeof RequestShape>;
type Refusal = MarketingRefusal<MarketingReleaseCode>;

const no = (code: MarketingReleaseCode, message: string): Refusal =>
  marketingRefuse(code, message);

const cents = (money: string) => Number(money.replace(".", ""));

function overCap(amount: string, cap: string | undefined): boolean {
  return cap !== undefined && cents(amount) > cents(cap);
}

function recordRefusal(c: Class, r: Request): Refusal | null {
  const rec = r.record;
  if (!rec) return no("no-record", "A standing release is needed.");
  if (rec.kind !== c.standing) {
    return no("record-wrong-kind", "The record is of another kind.");
  }
  if (rec.client !== r.client) {
    return no("record-wrong-client", "The record is another client's.");
  }
  if (rec.owner !== r.agent) {
    return no("record-wrong-owner", "The record is another agent's.");
  }
  if (rec.status !== "active") {
    return no("record-not-active", `The record is ${rec.status}.`);
  }
  if (r.today < rec.start || r.today > rec.end) {
    return no("record-out-of-dates", "Today is outside the record's dates.");
  }
  if (rec.level > r.level) {
    return no("record-level-too-high", "The record is above the level.");
  }
  return capRefusal(c, rec, r.amount);
}

function capRefusal(
  c: Class,
  rec: NonNullable<Request["record"]>,
  amount: string | undefined,
): Refusal | null {
  const caps = [rec.limits?.perActionCap, rec.limits?.budgetCap];
  if (amount === undefined) {
    return c.kind === "paid" && caps.some((x) => x !== undefined)
      ? no("amount-missing", "A paid action states its amount.") : null;
  }
  if (caps.some((cap) => overCap(amount, cap))) {
    return no("spend-above-limit", "The amount is above a limit.");
  }
  return null;
}

function cellOf(c: Class, level: 0 | 1 | 2): "alone" | "person" | "standing" {
  return level === 0 ? c.level0 : level === 1 ? c.level1 : c.level2;
}

/** Decides who may take an outward action: the agent, or a person. */
export function marketingDecideAction(
  input: MarketingActionRequest,
): MarketingActionDecision {
  const parsed = RequestShape.safeParse(input);
  if (!parsed.success) {
    return no("invalid-request", "The request is not valid.");
  }
  const request = parsed.data;
  const c = MARKETING_ACTION_CLASSES.find((x) => x.id === request.action);
  if (!c) return no("unknown-class", "No such class of action exists.");
  if (c.owner !== "all" && c.owner !== request.agent) {
    return no("not-owner", "The action is another role's.");
  }
  if (c.kind === "protective") return { ok: true, basis: "protective" };
  if (request.flags.length > 0) {
    return no("flagged", `A person decides: ${request.flags.join(", ")}.`);
  }
  const cell = cellOf(c, request.level);
  if (cell === "alone") return { ok: true, basis: "alone" };
  if (cell === "person") {
    return no("needs-person", "A person releases this at this level.");
  }
  return recordRefusal(c, request) ?? { ok: true, basis: "standing" };
}
