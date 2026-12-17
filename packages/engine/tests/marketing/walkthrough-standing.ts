import {
  MARKETING_ACTION_CLASSES,
  MARKETING_STANDING_RELEASES,
  MarketingStandingRelease,
  marketingStatedWords,
} from "@payroll/contract";
import type {
  MarketingNeverId,
  MarketingStandingRelease as Record,
} from "@payroll/contract";
import { marketingDecideAction } from "../../src/marketing/release";
import type { MarketingActionRequest } from "../../src/marketing/release";
import { dayOf } from "./walkthrough-kit";
import type { Doc } from "./walkthrough-kit";

export type Kind = (typeof MARKETING_STANDING_RELEASES)[number];
export type ActionClass = (typeof MARKETING_ACTION_CLASSES)[number];

/** The latest document of an artifact that was signed off or released. */
export function docOf(docs: readonly Doc[], artifact: string) {
  const live = docs.filter((d) => d.envelope.artifact === artifact
    && (d.envelope.status === "signed-off"
      || d.envelope.status === "released"));
  return live.sort((a, b) => b.envelope.version - a.envelope.version)[0];
}

const STATED: { [w: string]: string } = { platforms: "instagram, facebook",
  slots: "slot-1", campaigns: "slot-1", "reply classes": "slot-1",
  channels: "instagram", audience: "slot-1", sites: "slot-1",
  "listed fixes": "slot-1", "named pages": "slot-1" };

/** A valid record of a kind, built on the document it is based on. */
export function recordOf(
  kind: Kind,
  docs: readonly Doc[],
  client: string,
  day: number,
  patch: Partial<Record> = {},
): Record {
  const base = kind.basedOn === null ? undefined : docOf(docs, kind.basedOn);
  const states = Object.fromEntries(
    marketingStatedWords(kind.id).map((w) => [w, STATED[w]
      ?? `The ${w} are stated.`]));
  return MarketingStandingRelease.parse({
    id: `${kind.id}-1`, kind: kind.id, client, owner: kind.owner,
    ...(base ? { basedOn: { artifact: base.envelope.artifact,
      version: base.envelope.version } } : {}),
    states, level: Math.max(1, kind.fromLevel),
    start: dayOf(day), end: dayOf(day + 90), releasedBy:
      { name: "Walk Person", role: "Owner" }, releasedOn: dayOf(day),
    status: "active", ...(MARKETING_ACTION_CLASSES.some((c) =>
      c.kind === "paid" && c.standing === kind.id)
      ? { limits: { budgetCap: "1000.00" } } : {}), ...patch,
  });
}

/** The class a kind covers for its own owner, with the cell it needs. */
export function classOf(
  kind: Kind,
  cell: "level1" | "level2",
): ActionClass | undefined {
  return MARKETING_ACTION_CLASSES.find((c) => c.standing === kind.id
    && c.owner === kind.owner && c[cell] === "standing");
}

export function decide(
  c: ActionClass,
  base: Pick<MarketingActionRequest, "client" | "level" | "today">,
  patch: Partial<MarketingActionRequest> = {},
) {
  const rec = patch.record;
  const usage = rec === undefined ? {} : { usage: { record: rec.id,
    client: rec.client, period: `${base.today.slice(0, 7)}-01-31d`,
    amountSpent: "0.00", actionsPerDay: [] } };
  return marketingDecideAction({
    action: c.id, agent: c.owner as MarketingActionRequest["agent"],
    flags: [] as MarketingNeverId[], totalEnforced: true,
    platform: "instagram" as const,
    item: "slot-1",
    ...(c.kind === "paid" ? { amount: "10.00", spend: {
      budget: "5000.00", campaigns: [], actions: [] } } : {}),
    ...(c.kind === "paid" || c.kind === "public"
      ? { arabic: false, holds: [] } : {}),
    ...usage,
    ...base, ...patch,
  });
}
