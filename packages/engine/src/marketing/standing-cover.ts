import {
  IsoDate,
  MARKETING_ACTION_CLASSES,
  MARKETING_STANDING_RELEASES,
  MarketingStandingRelease,
} from "@payroll/contract";
import type {
  MarketingArtifactId,
  MarketingStandingUsage,
} from "@payroll/contract";
import {
  marketingCatalogueEntry,
  marketingLifecycleRow,
  marketingRefuse,
} from "./common";
import type { MarketingRefusal } from "./common";
import { marketingFils } from "./spend";

/** One row of the action classes. */
export type MarketingActionClass = (typeof MARKETING_ACTION_CLASSES)[number];

/** Every reason a standing release does not fit an action. */
export const MARKETING_FIT_CODES = [
  "no-record",
  "record-wrong-kind",
  "record-wrong-client",
  "record-wrong-owner",
  "record-not-active",
  "record-out-of-dates",
  "record-level-too-high",
  "record-wrong-platform",
  "record-wrong-item",
  "record-states-nothing",
  "no-budget-limit",
  "amount-missing",
  "spend-above-limit",
  "daily-limit",
  "usage-missing",
  "usage-wrong-record",
  "usage-wrong-period",
] as const;
/** A reason a standing release does not fit an action. */
export type MarketingFitCode = (typeof MARKETING_FIT_CODES)[number];

/** The parts of a record the fit reads. */
export type MarketingFitRecord = {
  id: string;
  kind: string;
  client: string;
  owner: string;
  status: "active" | "ended" | "revoked";
  start: string;
  end: string;
  level: 1 | 2;
  states?: Record<string, string> | undefined;
  limits?: {
    budgetCap?: string | undefined;
    perActionCap?: string | undefined;
    perDay?: number | undefined;
  } | undefined;
};

/** What the fit reads of the request. */
export type MarketingFitInput = {
  cls: MarketingActionClass;
  client: string;
  level: 0 | 1 | 2;
  today: string;
  amount?: string | undefined;
  platform?: string | undefined;
  item?: string | undefined;
  record?: MarketingFitRecord | undefined;
  usage?: MarketingStandingUsage | undefined;
};

type Fit = MarketingRefusal<MarketingFitCode> | null;
const no = (c: MarketingFitCode, m: string): Fit => marketingRefuse(c, m);
/** The stated words that name platforms. Every word a standing kind
 * must state is in exactly one of the three word lists. */
export const MARKETING_PLATFORM_WORDS: readonly string[] =
  ["platforms", "channels"];
/** The stated words that name the items a record covers. */
export const MARKETING_ITEM_WORDS: readonly string[] = ["slots",
  "campaigns", "reply classes", "audience", "sites", "listed fixes",
  "named pages"];
/** The stated words that are matched against nothing: limits, times,
 * rules, wording. */
export const MARKETING_OTHER_WORDS: readonly string[] = ["limits", "owner",
  "end date", "trigger", "hours", "frequency cap", "stop rules", "wording",
  "send times", "named recipients", "budget limits", "bid limits",
  "test reserve", "step size", "envelope", "documents", "recipients",
  "frequency", "named freelancers", "rate", "monthly hour limit",
  "traffic share", "guardrails", "named pulls", "sources", "WIP caps",
  "queue rules", "extra checks", "signed wording", "ladder to day 15",
  "recipient", "schedule", "templates", "sizes", "languages"];
const PLATFORM_WORDS = [...MARKETING_PLATFORM_WORDS];
const ITEM_WORDS = [...MARKETING_ITEM_WORDS];
const HARD = ["public", "paid", "sent-to-people", "live-change"];

function entries(prose: string): string[] {
  return prose.split(/[,;\n]/).map((s) => s.trim().toLowerCase())
    .filter((s) => s !== "");
}

function listed(r: MarketingFitRecord, words: string[]): string[] {
  return words.flatMap((w) => entries(r.states?.[w] ?? ""));
}

/** Names the kind lists to state, among the given words. */
function asked(kind: string | null, words: string[]): boolean {
  const k = MARKETING_STANDING_RELEASES.find((s) => s.id === kind);
  const must: readonly string[] = k?.mustState ?? [];
  return words.some((w) => must.includes(w));
}

function stated(i: MarketingFitInput, r: MarketingFitRecord): Fit {
  const hard = HARD.includes(i.cls.kind);
  const one = (words: string[], value: string | undefined, what: string,
    code: MarketingFitCode): Fit => {
    const list = listed(r, words);
    if (hard && asked(i.cls.standing, words) && list.length === 0) {
      return no("record-states-nothing", `The record names no ${what}.`);
    }
    const hit = value !== undefined && list.includes(value.toLowerCase());
    return list.length > 0 && !hit
      ? no(code, `The record does not name this ${what}.`) : null;
  };
  return one(PLATFORM_WORDS, i.platform, "platform", "record-wrong-platform")
    ?? one(ITEM_WORDS, i.item, "item", "record-wrong-item");
}

function identity(i: MarketingFitInput, r: MarketingFitRecord): Fit {
  const owner = ownerOfKind(i.cls.standing ?? "");
  if (r.kind !== i.cls.standing) {
    return no("record-wrong-kind", "The record is of another kind.");
  }
  if (r.client !== i.client) {
    return no("record-wrong-client", "The record is another client's.");
  }
  if (r.owner !== owner) {
    return no("record-wrong-owner", "The record has the wrong owner.");
  }
  if (r.status !== "active") {
    return no("record-not-active", `The record is ${r.status}.`);
  }
  if (i.today < r.start || i.today > r.end) {
    return no("record-out-of-dates", "Today is outside the record's dates.");
  }
  return r.level > i.level
    ? no("record-level-too-high", "The record is above the level.") : null;
}

function usageFit(i: MarketingFitInput, r: MarketingFitRecord): Fit {
  const u = i.usage;
  if (!u) return no("usage-missing", "What was spent so far is not given.");
  if (u.record !== r.id || u.client !== r.client) {
    return no("usage-wrong-record", "The usage is of another record.");
  }
  return u.period === i.today.slice(0, 7) ? null
    : no("usage-wrong-period", "The usage is of another period.");
}

function limitsFit(i: MarketingFitInput, r: MarketingFitRecord): Fit {
  const lim = r.limits;
  const paid = i.cls.kind === "paid";
  if (paid && lim?.budgetCap === undefined) {
    return no("no-budget-limit", "A paid action needs a budget limit.");
  }
  if (paid && i.amount === undefined) {
    return no("amount-missing", "A paid action states its amount.");
  }
  const bad = i.amount === undefined ? null : amountFit(i, r);
  if (bad) return bad;
  const counted = lim?.budgetCap !== undefined || lim?.perDay !== undefined;
  return paid || counted ? usageFit(i, r) ?? dayFit(i, r) : null;
}

function amountFit(i: MarketingFitInput, r: MarketingFitRecord): Fit {
  const fils = marketingFils(i.amount ?? "0.00");
  const { perActionCap: one, budgetCap: all } = r.limits ?? {};
  if (one !== undefined && fils > marketingFils(one)) {
    return no("spend-above-limit", "The amount is above the limit per action.");
  }
  if (all === undefined) return null;
  const spent = i.usage ? marketingFils(i.usage.amountSpent) : 0;
  return fils + spent > marketingFils(all)
    ? no("spend-above-limit", "The amount would pass the budget limit.")
    : null;
}

function dayFit(i: MarketingFitInput, r: MarketingFitRecord): Fit {
  const cap = r.limits?.perDay;
  if (cap === undefined) return null;
  const today = (i.usage?.actionsPerDay ?? [])
    .filter((d) => d.day === i.today).reduce((n, d) => n + d.count, 0);
  return today + 1 > cap
    ? no("daily-limit", "The daily limit of actions is reached.") : null;
}

/** Null when the record fits the action, else why it does not. */
export function marketingRecordFits(i: MarketingFitInput): Fit {
  if (!i.record) return no("no-record", "A standing release is needed.");
  if (!MarketingStandingRelease.safeParse(i.record).success) {
    return no("no-record", "The standing release is not a valid record.");
  }
  return identity(i, i.record) ?? stated(i, i.record) ?? limitsFit(i, i.record);
}

/** What a standing release must be for a waiver of a client approval. */
export type MarketingCoverInput = {
  artifact: MarketingArtifactId;
  client: string;
  level: 0 | 1 | 2;
  /** The client's local date, from the host. */
  today: string;
  records: readonly MarketingFitRecord[];
  /** The standing kinds the document's lifecycle row says waive its
   * client approval (`waivedBy`). Absent: nothing covers it. */
  waivedBy?: readonly string[] | undefined;
};

/** Every reason a standing release does not stand in. */
export const MARKETING_COVER_CODES = [
  "not-unless-standing",
  "no-covering-record",
] as const;
/** A reason a standing release does not stand in. */
export type MarketingCoverCode = (typeof MARKETING_COVER_CODES)[number];

/** The record that covers, or why none does. */
export type MarketingCoverAnswer =
  | { ok: true; record: string }
  | MarketingRefusal<MarketingCoverCode>;

function cellAt(c: MarketingActionClass, level: 0 | 1 | 2): string {
  return level === 0 ? c.level0 : level === 1 ? c.level1 : c.level2;
}

/** True when an active, in-date record waives the client's approval.
 * A record covers only if its kind is in the row's `waivedBy` list
 * (absent list: nothing covers, fail closed), it is a valid standing
 * release of its kind's owner, the client's, active, in date on the
 * client's local `today`, not above the level, and a class of the
 * document's producer holds that kind as standing at the level. */
export function marketingStandingCovers(i: MarketingCoverInput):
  MarketingCoverAnswer {
  const row = marketingLifecycleRow(i.artifact);
  const producer = marketingCatalogueEntry(i.artifact)?.producer;
  if (row?.clientApproval !== "unless-standing" || !producer
    || !IsoDate.safeParse(i.today).success) {
    return marketingRefuse("not-unless-standing",
      "This document's client approval is not waived by a standing release.");
  }
  const kinds = MARKETING_ACTION_CLASSES.filter((c) =>
    c.owner === producer && c.standing !== null
    && cellAt(c, i.level) === "standing").map((c) => c.standing);
  const listed = i.waivedBy ?? [];
  const hit = i.records.find((r) => r.client === i.client
    && listed.includes(r.kind)
    && MarketingStandingRelease.safeParse(r).success
    && r.owner === ownerOfKind(r.kind)
    && r.status === "active" && r.level <= i.level
    && i.today >= r.start && i.today <= r.end
    && (kinds as (string | null)[]).includes(r.kind));
  return hit ? { ok: true, record: hit.id }
    : marketingRefuse("no-covering-record",
      "No live standing release covers this document at this level.");
}

function ownerOfKind(kind: string): string | undefined {
  return MARKETING_STANDING_RELEASES.find((s) => s.id === kind)?.owner;
}
