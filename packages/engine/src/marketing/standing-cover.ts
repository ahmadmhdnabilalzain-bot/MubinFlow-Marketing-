import {
  MARKETING_ACTION_CLASSES,
  MARKETING_STANDING_RELEASES,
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
const ITEM_WORDS = ["slots", "campaigns", "reply classes"];

function entries(prose: string): string[] {
  return prose.split(/[,;\n]/).map((s) => s.trim().toLowerCase())
    .filter((s) => s !== "");
}

function stated(i: MarketingFitInput, r: MarketingFitRecord): Fit {
  const platforms = r.states?.platforms;
  const hit = (p: string | undefined, list: string[]) =>
    p !== undefined && list.includes(p.toLowerCase());
  if (platforms !== undefined && !hit(i.platform, entries(platforms))) {
    return no("record-wrong-platform",
      "The record does not name this platform.");
  }
  const words = ITEM_WORDS.filter((w) => r.states?.[w] !== undefined);
  const items = words.flatMap((w) => entries(r.states?.[w] ?? ""));
  if (words.length > 0 && !hit(i.item, items)) {
    return no("record-wrong-item", "The record does not name this item.");
  }
  return null;
}

function identity(i: MarketingFitInput, r: MarketingFitRecord): Fit {
  const owner = MARKETING_STANDING_RELEASES.find(
    (s) => s.id === i.cls.standing)?.owner;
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
  return identity(i, i.record) ?? stated(i, i.record) ?? limitsFit(i, i.record);
}

/** What a standing release must be for a waiver of a client approval. */
export type MarketingCoverInput = {
  artifact: MarketingArtifactId;
  client: string;
  level: 0 | 1 | 2;
  today: string;
  records: readonly MarketingFitRecord[];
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

/** True when an active, in-date record waives the client's approval. */
export function marketingStandingCovers(i: MarketingCoverInput):
  MarketingCoverAnswer {
  const row = marketingLifecycleRow(i.artifact);
  const producer = marketingCatalogueEntry(i.artifact)?.producer;
  if (row?.clientApproval !== "unless-standing" || !producer) {
    return marketingRefuse("not-unless-standing",
      "This document's client approval is not waived by a standing release.");
  }
  const kinds = MARKETING_ACTION_CLASSES.filter((c) =>
    c.owner === producer && c.standing !== null
    && cellAt(c, i.level) === "standing").map((c) => c.standing);
  const hit = i.records.find((r) => r.client === i.client
    && r.status === "active" && r.level <= i.level
    && i.today >= r.start && i.today <= r.end
    && (kinds as (string | null)[]).includes(r.kind));
  return hit ? { ok: true, record: hit.id }
    : marketingRefuse("no-covering-record",
      "No live standing release covers this document at this level.");
}
