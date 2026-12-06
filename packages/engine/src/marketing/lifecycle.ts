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
import { marketingCanStart } from "./gates";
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
};

/** One next step: a move or a start, and who makes it. */
export type MarketingStep = {
  kind: MarketingMove["kind"] | "start";
  artifact: MarketingArtifactId;
  by: MarketingAgentId | "person" | "client";
};

type Entry = MarketingCatalogueEntry;
type Row = MarketingLifecycleRow;
type Out = MarketingStep[];

const step = (kind: MarketingStep["kind"], artifact: MarketingArtifactId,
  by: MarketingStep["by"]): MarketingStep => ({ kind, artifact, by });

function inReview(d: MarketingHaveDoc, e: Entry): Out {
  const done = d.reviewedBy ?? [];
  const pending = e.reviewers.filter((r) => !done.includes(r));
  if (pending.length > 0) {
    return pending.map((r) => step("review", d.artifact, r));
  }
  return e.signOff === null ? [] : [step("sign-off", d.artifact, e.signOff)];
}

function signedOff(
  d: MarketingHaveDoc,
  e: Entry,
  r: Row,
  major: boolean,
): Out {
  if (marketingApprovalRequired(e, major) && !d.approved && e.approval) {
    return [step("approve", d.artifact, e.approval.by)];
  }
  if (r.clientApproval === "none") return [];
  return d.clientApproved
    ? [step("release", d.artifact, "person")]
    : [step("client-approve", d.artifact, "client")];
}

/** No signer: a client-facing document goes out by a person's release. */
function unsigned(d: MarketingHaveDoc, r: Row): Out {
  return r.clientApproval === "none" ? []
    : [step("release", d.artifact, "person")];
}

function nextMove(d: MarketingHaveDoc, f: MarketingNextFacts): Out {
  const e = marketingCatalogueEntry(d.artifact);
  const r = marketingLifecycleRow(d.artifact);
  if (!e || !r) return [];
  switch (d.status) {
    case "draft":
    case "changes-requested":
      if (e.signOff !== null) return [step("submit", d.artifact, e.producer)];
      return d.status === "draft" ? unsigned(d, r) : [];
    case "in-review": return inReview(d, e);
    case "signed-off": return signedOff(d, e, r, f.major);
    default: return [];
  }
}

/** What comes next for a client: moves on documents, then starts. */
export function marketingNextSteps(
  have: readonly MarketingHaveDoc[],
  facts: MarketingNextFacts,
): MarketingStep[] {
  const moves = have.flatMap((d) => nextMove(d, facts));
  const order = Object.values(MARKETING_ORDER).flat() as MarketingArtifactId[];
  const starts = order
    .filter((id) => !have.some((h) => h.artifact === id))
    .filter((id) => marketingCanStart(id, have,
      { conditions: facts.conditions }).ok)
    .map((id) => step("start", id, marketingCatalogueEntry(id)!.producer));
  return [...moves, ...starts];
}
