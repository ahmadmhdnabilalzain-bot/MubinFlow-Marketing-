import { z } from "zod";
import { IsoDate, Money, text } from "./primitives";
import { MarketingPerson, MarketingRef, marketingProse }
  from "./marketing-fields";
import { MarketingAgentId } from "./marketing-org";
import { MarketingClientId } from "./marketing-product-ids";
import {
  MARKETING_STANDING_RELEASES,
  MarketingStandingReleaseId,
} from "./marketing-policy";

/** The id of one standing-release record: kebab-case. */
// bound: id
export const MarketingStandingReleaseRecordId = z.string()
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/).max(80);

/** The words of a kind's `mustState` the record leaves to other fields. */
const ELSEWHERE = ["owner", "end date"];

/** Caps a standing release sets on money and volume. */
const Limits = z.strictObject({
  budgetCap: Money.optional(),
  perActionCap: Money.optional(),
  perDay: z.number().int().min(1).optional(),
});

/** Whether a standing release is in force, finished or withdrawn. */
export const MarketingStandingReleaseStatus =
  z.enum(["active", "ended", "revoked"]);

const DAY = 86_400_000;
const days = (from: string, to: string) =>
  Math.round((Date.parse(to) - Date.parse(from)) / DAY);

/** The words a record must state: the kind's `mustState` less the two. */
export function marketingStatedWords(
  kind: MarketingStandingReleaseId,
): string[] {
  const k = MARKETING_STANDING_RELEASES.find((s) => s.id === kind);
  const must: readonly string[] = k?.mustState ?? [];
  return must.filter((w) => !ELSEWHERE.includes(w));
}

type Rec = {
  kind: MarketingStandingReleaseId;
  owner: string;
  basedOn?: { artifact: string; version: number } | undefined;
  states: Record<string, string>;
  level: 1 | 2;
  start: string;
  end: string;
  releasedOn: string;
};
type Ctx = z.RefinementCtx;
const fail = (ctx: Ctx, path: (string | number)[], message: string) =>
  ctx.addIssue({ code: "custom", path, message });

function checkKind(r: Rec, ctx: Ctx) {
  const k = MARKETING_STANDING_RELEASES.find((s) => s.id === r.kind);
  if (!k) return;
  if (r.owner !== k.owner) {
    fail(ctx, ["owner"], `${r.kind} is owned by ${k.owner}`);
  }
  if (k.basedOn !== null && r.basedOn?.artifact !== k.basedOn) {
    fail(ctx, ["basedOn"], `${r.kind} is based on a ${k.basedOn}`);
  }
  if (r.level < k.fromLevel) {
    fail(ctx, ["level"], `${r.kind} starts at level ${k.fromLevel}`);
  }
}

function checkStates(r: Rec, ctx: Ctx) {
  const words = marketingStatedWords(r.kind);
  for (const w of words) {
    if (!Object.hasOwn(r.states, w)) {
      fail(ctx, ["states", w], `${r.kind} must state "${w}"`);
    }
  }
  for (const key of Object.keys(r.states)) {
    if (!words.includes(key)) {
      fail(ctx, ["states", key], `${r.kind} states no "${key}"`);
    }
  }
}

function checkDates(r: Rec, ctx: Ctx) {
  const span = days(r.start, r.end);
  if (span <= 0) fail(ctx, ["end"], "the end is after the start");
  else if (span > 366) {
    fail(ctx, ["end"], "a standing release runs 366 days at most");
  }
  if (r.releasedOn > r.start) {
    fail(ctx, ["releasedOn"], "the release is not after the start");
  }
}

/** The record of one standing release a person made (hand-offs, 1 and 2). */
export const MarketingStandingRelease = z.strictObject({
  id: MarketingStandingReleaseRecordId,
  kind: MarketingStandingReleaseId,
  client: MarketingClientId,
  owner: MarketingAgentId,
  basedOn: MarketingRef.optional(),
  states: z.record(z.string(), marketingProse(1000)),
  limits: Limits.optional(),
  level: z.union([z.literal(1), z.literal(2)]),
  start: IsoDate,
  end: IsoDate,
  releasedBy: MarketingPerson,
  releasedOn: IsoDate,
  status: MarketingStandingReleaseStatus,
}).superRefine((r, ctx) => {
  checkKind(r, ctx);
  checkStates(r, ctx);
  checkDates(r, ctx);
});
export type MarketingStandingRelease = z.infer<
  typeof MarketingStandingRelease>;
