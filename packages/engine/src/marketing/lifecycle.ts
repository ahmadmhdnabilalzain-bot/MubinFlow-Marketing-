import { MARKETING_ORDER } from "@payroll/contract";
import type { MarketingAgentId, MarketingArtifactId }
  from "@payroll/contract";
import {
  marketingApprovalRequired,
  marketingCatalogueEntry,
  marketingLifecycleRow,
} from "./common";
import type {
  MarketingCatalogueEntry,
  MarketingLifecycleRow,
} from "./common";
import { marketingCanStart, marketingCurrent } from "./gates";
import type { MarketingHave } from "./gates";
import type { MarketingMove } from "./status";

/** A document that exists, with what `status.ts` also needs to know. */
export type MarketingHaveDoc = MarketingHave & {
  reviewedBy?: readonly MarketingAgentId[];
  approved?: boolean;
};

/** What holds for the client now. */
export type MarketingNextFacts = {
  major: boolean;
  conditions: readonly string[];
  requiredReviewers?: readonly MarketingAgentId[];
};

/** One next step: a move or a start, and who makes it. */
export type MarketingStep = {
  kind: MarketingMove["kind"] | "start";
  artifact: MarketingArtifactId;
  version: number;
  by: MarketingAgentId | "person" | "client";
};

type Entry = MarketingCatalogueEntry;
type Row = MarketingLifecycleRow;
type Out = MarketingStep[];

const step = (kind: MarketingStep["kind"], artifact: MarketingArtifactId,
  by: MarketingStep["by"], version = 1): MarketingStep =>
  ({ kind, artifact, version, by });

function inReview(d: MarketingHaveDoc, e: Entry, f: MarketingNextFacts): Out {
  const done = d.reviewedBy ?? [];
  const asked = f.requiredReviewers ?? e.reviewers;
  const pending = e.reviewers.filter((r) => asked.includes(r)
    && !done.includes(r));
  const s = (kind: MarketingStep["kind"], by: MarketingStep["by"]) =>
    step(kind, d.artifact, by, d.version);
  if (pending.length > 0) return pending.map((r) => s("review", r));
  return e.signOff === null ? [] : [s("sign-off", e.signOff)];
}

function signedOff(d: MarketingHaveDoc, e: Entry, r: Row, major: boolean): Out {
  const s = (kind: MarketingStep["kind"], by: MarketingStep["by"]) =>
    step(kind, d.artifact, by, d.version);
  if (marketingApprovalRequired(e, major) && !d.approved && e.approval) {
    return [s("approve", e.approval.by)];
  }
  if (!r.release) return [];
  if (r.clientApproval !== "none" && !d.clientApproved) {
    return [s("client-approve", "client")];
  }
  return [s("release", "person")];
}

/** No signer: a releasable document goes out by a person's release. */
function unsigned(d: MarketingHaveDoc, r: Row): Out {
  return r.release ? [step("release", d.artifact, "person", d.version)]
    : [];
}

function nextMove(d: MarketingHaveDoc, f: MarketingNextFacts): Out {
  const e = marketingCatalogueEntry(d.artifact);
  const r = marketingLifecycleRow(d.artifact);
  if (!e || !r) return [];
  switch (d.status) {
    case "draft":
    case "changes-requested":
      if (e.signOff !== null) {
        return [step("submit", d.artifact, e.producer, d.version)];
      }
      return d.status === "draft" ? unsigned(d, r) : [];
    case "in-review": return inReview(d, e, f);
    case "signed-off": return signedOff(d, e, r, f.major);
    default: return [];
  }
}

const ORDER = Object.values(MARKETING_ORDER).flat() as MarketingArtifactId[];
const place = (id: MarketingArtifactId) => {
  const i = ORDER.indexOf(id);
  return i < 0 ? ORDER.length : i;
};

/** The version this artifact may start now, or null. */
function startable(
  id: MarketingArtifactId,
  live: readonly MarketingHaveDoc[],
  conditions: readonly string[],
): 1 | 2 | null {
  const cur = live.find((h) => h.artifact === id);
  if (!cur) return marketingCanStart(id, live, { conditions }).ok ? 1 : null;
  const first = cur.version === 1
    && (cur.status === "signed-off" || cur.status === "released");
  if (!first || !marketingLifecycleRow(id)?.needsV2) return null;
  return marketingCanStart(id, live, { version: 2, conditions }).ok ? 2 : null;
}

/** What comes next for a client: moves on documents, then starts. */
export function marketingNextSteps(
  have: readonly MarketingHaveDoc[],
  facts: MarketingNextFacts,
): MarketingStep[] {
  const live = marketingCurrent(have);
  const moves = [...live].sort((a, b) => place(a.artifact) - place(b.artifact))
    .flatMap((d) => nextMove(d, facts));
  const starts = ORDER.flatMap((id) => {
    const version = startable(id, live, facts.conditions);
    const e = marketingCatalogueEntry(id);
    return version === null || !e ? [] : [step("start", id, e.producer,
      version)];
  });
  return [...moves, ...starts];
}
