import {
  MARKETING_ACTION_CLASSES,
  MARKETING_ARTIFACTS,
} from "@payroll/contract";
import type {
  MarketingAgentId,
  MarketingArtifactId,
  MarketingEnvelope,
} from "@payroll/contract";
import { marketingLifecycleRow } from "../../src/marketing/common";
import type { MarketingCatalogueEntry } from "../../src/marketing/common";
import { marketingApplyMove } from "../../src/marketing/status";
import type {
  MarketingMove,
  MarketingMoveFacts,
} from "../../src/marketing/status";

export const TODAY = "2026-12-20";
export const DAY0 = "2026-12-01";

export type Entry = MarketingCatalogueEntry;
export const entries: readonly Entry[] = MARKETING_ARTIFACTS;

/** The lifecycle client-approval word of an artifact. */
export const approvalOf = (id: MarketingArtifactId) =>
  marketingLifecycleRow(id)?.clientApproval ?? "none";

/** The first catalogue entry that has the given properties. */
export function find(pred: (e: Entry) => boolean): Entry {
  const e = entries.find(pred);
  if (!e) throw new Error("no catalogue entry has these properties");
  return e;
}

/** True when the lifecycle row says the document may be released. */
export const releasable = (e: Entry) =>
  marketingLifecycleRow(e.id)?.release === true;

export const plain = () =>
  find((e) => e.signOff !== null && e.reviewers.length === 0
    && e.approval === null && approvalOf(e.id) === "none" && releasable(e));
/** A document of a kind that is never released. */
export const unreleasable = () =>
  find((e) => e.signOff !== null && !releasable(e)
    && approvalOf(e.id) === "none");
/** A document with no signer and no release: used as it is. */
export const usedAsIs = () =>
  find((e) => e.signOff === null && !releasable(e));
export const reviewed = () =>
  find((e) => e.signOff !== null && e.reviewers.length > 0
    && e.approval === null);
export const withApprover = () =>
  find((e) => e.signOff !== null && e.approval !== null && releasable(e));
export const clientOwned = () =>
  find((e) => e.inProduct && e.signOff !== null && e.approval === null
    && approvalOf(e.id) === "always" && releasable(e));
export const unlessStanding = () =>
  find((e) => e.signOff !== null && approvalOf(e.id) === "unless-standing"
    && releasable(e));
export const noSigner = () =>
  find((e) => e.signOff === null && approvalOf(e.id) === "none"
    && releasable(e));

/** A draft envelope for an artifact, with optional changes. */
export function envelope(
  e: Entry,
  patch: Record<string, unknown> = {},
): MarketingEnvelope {
  return {
    artifact: e.id, client: "test-client", version: 1, date: DAY0,
    author: e.producer, status: "draft", builtFrom: [], reviews: [],
    openItems: [], handOff: [], ...patch,
  } as MarketingEnvelope;
}

export const facts = (
  e: Entry,
  patch: Partial<MarketingMoveFacts> = {},
): MarketingMoveFacts => ({
  today: TODAY, major: false, requiredReviewers: [...e.reviewers],
  newerSignedOff: true, ...patch,
});

export const agent = (id: string) => id as MarketingAgentId;
export const signer = (e: Entry) => e.signOff as MarketingAgentId;
export const approver = (e: Entry) => e.approval?.by as MarketingAgentId;

/** An agent that is not in the list. */
export function otherThan(...ids: readonly string[]): MarketingAgentId {
  const a = entries.map((x) => x.producer).find((p) => !ids.includes(p));
  return a as MarketingAgentId;
}

/** A standing kind a producer's class holds at level 2, if any. */
export const coveringKind = (e: Entry) => MARKETING_ACTION_CLASSES.find(
  (c) => c.owner === e.producer && c.standing !== null
    && c.level2 === "standing")?.standing ?? null;

/** `marketingApplyMove`, with a release made by the actor the row asks
 * for (LEDGER 4qp): the named seat of an agent row; a person's name is
 * kept for a client row. Older tests name a person for every row. */
export function applyMove(
  env: MarketingEnvelope,
  move: MarketingMove,
  f: MarketingMoveFacts,
) {
  let m = move;
  try {
    const row = marketingLifecycleRow(env.artifact);
    if (move.kind === "release" && row?.releasedBy === "agent"
      && row.releaseSeat !== undefined) m = { ...move, by: row.releaseSeat };
  } catch { /* hostile input: the move is applied as it came */ }
  return marketingApplyMove(env, m, f);
}
