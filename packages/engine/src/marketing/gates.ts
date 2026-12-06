import { z } from "zod";
import {
  MarketingArtifactId,
  MarketingPeriod,
  MarketingServiceId,
  MarketingStatus,
} from "@payroll/contract";
import {
  marketingCatalogueEntry,
  marketingLifecycleRow,
  marketingServiceOf,
} from "./common";
import type { MarketingNeed } from "./common";

/** Every reason a start is refused. */
export const MARKETING_GATE_CODES = [
  "invalid-input",
  "unknown-artifact",
  "out-of-scope",
  "not-in-product",
  "needs-missing",
] as const;
/** A reason a start is refused. */
export type MarketingGateCode = (typeof MARKETING_GATE_CODES)[number];

/** An artifact that exists for the client: a live version, and the
 * period it belongs to when its cadence has one. */
export type MarketingHave = {
  artifact: MarketingArtifactId;
  version: number;
  status: MarketingStatus;
  clientApproved: boolean;
  period?: string | undefined;
};

/** What a start is judged against: the scope, the period, the
 * conditions that hold (`whenId`s), and which version is to start. */
export type MarketingStartOptions = {
  scope: readonly MarketingServiceId[];
  period: string;
  conditions: readonly string[];
  version?: 1 | 2;
};

/** A need that is not met, and what is there instead. */
export type MarketingMissing = {
  artifact: MarketingArtifactId;
  needed: "draft" | "signed-off";
  version?: number;
  clientApproved?: true;
  there: { version: number; status: MarketingStatus;
    clientApproved: boolean } | null;
};

/** The answer: `ok`, what is missing, and the conditions to declare. */
export type MarketingStartResult = {
  ok: boolean;
  code?: MarketingGateCode;
  message?: string;
  missing: MarketingMissing[];
  advice: MarketingNeed[];
};

const HaveShape = z.object({
  artifact: MarketingArtifactId,
  version: z.number().int().min(1),
  status: MarketingStatus,
  clientApproved: z.boolean(),
  period: MarketingPeriod.optional(),
});
const OptionsShape = z.object({
  scope: z.array(MarketingServiceId),
  period: MarketingPeriod,
  conditions: z.array(z.string()),
  version: z.union([z.literal(1), z.literal(2)]).optional(),
});

const DONE: readonly MarketingStatus[] = ["signed-off", "released"];
const PERIODIC = ["weekly", "monthly", "quarterly"];

const months = (p: string) => Number(p.slice(0, 4)) * 12
  + Number(p.slice(5, 7));

/** True when this cadence keeps one current version for each period. */
export function marketingIsPeriodic(artifact: MarketingArtifactId):
  boolean {
  return PERIODIC.includes(marketingLifecycleRow(artifact)?.cadence ?? "");
}

function wantedVersion(n: MarketingNeed): number {
  return n.version === undefined ? 1 : Number(n.version.replace(/^v/, ""));
}

function met(n: MarketingNeed, h: MarketingHave | undefined): boolean {
  if (!h) return false;
  if (n.status === "signed-off" && !DONE.includes(h.status)) return false;
  if (n.clientApproved === true && !h.clientApproved) return false;
  return h.version >= wantedVersion(n);
}

function missingOf(n: MarketingNeed, h: MarketingHave | undefined) {
  const m: MarketingMissing = {
    artifact: n.artifact,
    needed: n.status,
    there: h
      ? { version: h.version, status: h.status,
        clientApproved: h.clientApproved }
      : null,
  };
  if (n.version !== undefined) m.version = wantedVersion(n);
  if (n.clientApproved === true) m.clientApproved = true;
  return m;
}

const newer = (a: MarketingHave, b: MarketingHave,
  periodic: boolean): boolean => periodic
  ? months(a.period ?? "0000-00") > months(b.period ?? "0000-00")
    || (a.period === b.period && a.version > b.version)
  : a.version > b.version;

/**
 * The current document of each artifact for each period it keeps one
 * for: the latest version that is not superseded, whatever the order of
 * `have`. A cadence-free artifact has one current document in all.
 */
export function marketingCurrent<T extends MarketingHave>(
  have: readonly T[],
): T[] {
  if (!Array.isArray(have)) return [];
  const best = new Map<string, T>();
  for (const h of have) {
    if (typeof h !== "object" || h === null) continue;
    const key = marketingIsPeriodic(h.artifact)
      ? `${h.artifact}/${h.period ?? ""}` : h.artifact;
    const top = best.get(key);
    if (h.status !== "superseded" && (!top || h.version > top.version)) {
      best.set(key, h);
    }
  }
  return [...best.values()];
}

/** The versions of a needed artifact that its cadence lets count for
 * the period, best first: weekly and monthly by the period itself,
 * quarterly by one at most two periods old, the rest by any. */
function counting(n: MarketingNeed, live: readonly MarketingHave[],
  period: string): MarketingHave[] {
  const own = live.filter((h) => h.artifact === n.artifact
    && h.status !== "superseded");
  const word = marketingLifecycleRow(n.artifact)?.cadence;
  const inside = own.filter((h) => {
    if (word === "weekly" || word === "monthly") return h.period === period;
    if (word !== "quarterly") return true;
    const age = h.period === undefined ? -1
      : months(period) - months(h.period);
    return age >= 0 && age <= 2;
  });
  const p = PERIODIC.includes(word ?? "");
  return inside.sort((a, b) => (newer(a, b, p) ? -1 : newer(b, a, p) ? 1
    : 0));
}

function unmet(n: MarketingNeed, live: readonly MarketingHave[],
  period: string) {
  const list = counting(n, live, period);
  const weekly = marketingLifecycleRow(n.artifact)?.cadence === "weekly";
  const ok = weekly ? list.some((h) => met(n, h)) : met(n, list[0]);
  return ok ? null : missingOf(n, list[0]);
}

const refuse = (code: MarketingGateCode, message: string):
  MarketingStartResult => ({ ok: false, code, message, missing: [],
  advice: [] });

/** Says whether an artifact may start, given what exists, the scope,
 * the period and the conditions that hold. A document out of scope
 * cannot start; a need on one is no gate; a conditional need is a gate
 * only when its `whenId` holds. */
export function marketingCanStart(
  artifact: MarketingArtifactId,
  have: readonly MarketingHave[],
  options: MarketingStartOptions,
): MarketingStartResult {
  const h = z.array(HaveShape).safeParse(have);
  const o = OptionsShape.safeParse(options);
  if (!h.success || !o.success || typeof artifact !== "string") {
    return refuse("invalid-input", "The start input is not valid.");
  }
  const row = marketingLifecycleRow(artifact);
  const entry = marketingCatalogueEntry(artifact);
  if (!row || !entry) {
    return refuse("unknown-artifact", "The artifact has no lifecycle row.");
  }
  const { scope, period, conditions, version } = o.data;
  const inScope = (id: MarketingArtifactId) => {
    const s = marketingServiceOf(id);
    return s !== undefined && scope.includes(s);
  };
  if (!inScope(artifact)) {
    return refuse("out-of-scope", "The artifact's service is out of scope.");
  }
  if (!entry.inProduct) {
    return refuse("not-in-product", "The product does not make this.");
  }
  return judge(row, h.data as MarketingHave[], { period, conditions,
    version }, inScope);
}

function judge(
  row: NonNullable<ReturnType<typeof marketingLifecycleRow>>,
  have: readonly MarketingHave[],
  o: { period: string; conditions: readonly string[];
    version?: 1 | 2 | undefined },
  inScope: (id: MarketingArtifactId) => boolean,
): MarketingStartResult {
  const live = have.filter((x) => x.status !== "superseded");
  const when = (row.needsWhen ?? []).filter((n) => inScope(n.artifact));
  const held = (n: MarketingNeed) => n.whenId !== undefined
    && o.conditions.includes(n.whenId);
  const gates = [
    ...row.needs,
    ...(o.version === 2 ? (row.needsV2 ?? []) : []),
    ...when.filter(held),
  ].filter((n) => inScope(n.artifact));
  const advice = when.filter((n) => !held(n));
  const missing = gates.flatMap((n) => unmet(n, live, o.period) ?? []);
  if (missing.length === 0) return { ok: true, missing, advice };
  return { ok: false, code: "needs-missing", missing, advice,
    message: `${missing.length} need(s) are not met yet.` };
}
