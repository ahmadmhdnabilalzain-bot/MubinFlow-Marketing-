// The two things a release request must show before an action is
// built from a document: that this step calls for it, and that the
// document is the caller's to send and ready to be sent.
import {
  marketingDraftJudge, marketingScoredPass,
} from "@payroll/engine/marketing";
import {
  MARKETING_ACTION_CLASSES, type MarketingActionClassId,
  type MarketingStoredDocument,
} from "@payroll/contract";
import {
  marketingApprovalRequired, marketingCatalogueEntry,
  marketingLifecycleRow,
} from "@payroll/engine/marketing";
import { marketingDeliveryBlock } from "./first-shot-deliver";
import { marketingToolNo, type MarketingToolEnv } from "./toolhost-types";

type Ref = { artifact: string; version: number };

/** Refuses a request that this run's step does not call for: the step
 * is the caller's own and is on the document the action is built from
 * (the version it takes, or the one it makes). */
export function marketingStepCalls(env: MarketingToolEnv, ref: Ref) {
  const s = env.run.step;
  const mine = s.by === env.run.agent && s.artifact === ref.artifact
    && (ref.version === s.version || ref.version === s.version + 1);
  return mine ? null : marketingToolNo("not-your-step",
    "this step does not call for that document to be sent");
}

// contract: missing. No data maps an action class to the documents it
// may send. Until it does: the document's producer, or the class's own
// owner for a document that is signed off or released.
/** Refuses a document the caller may not send, or that is not ready. */
export function marketingDocumentReady(env: MarketingToolEnv,
  classId: MarketingActionClassId, d: MarketingStoredDocument,
  major: boolean) {
  const e = d.envelope;
  const entry = marketingCatalogueEntry(e.artifact);
  const row = marketingLifecycleRow(e.artifact);
  const cls = MARKETING_ACTION_CLASSES.find((c) => c.id === classId);
  const agent = env.run.agent;
  if (!entry || !row || !cls) {
    return marketingToolNo("not-your-document", "no such document kind");
  }
  const owner = cls.owner === "all" || cls.owner === agent;
  if (entry.producer !== agent && !(owner && e.status !== "draft")) {
    return marketingToolNo("not-your-document",
      "the document is not yours to send");
  }
  const draftOk = e.status === "draft" && entry.signOff === null
    && entry.producer === agent
    && (marketingDraftJudge(e.artifact, e.author) === null
      || marketingScoredPass(e));
  if (e.status !== "signed-off" && e.status !== "released" && !draftOk) {
    return marketingToolNo("not-ready", `a ${e.status} document is not `
      + "ready to be sent");
  }
  if (marketingApprovalRequired(entry, major) && !e.approval) {
    return marketingToolNo("not-ready", "its approval is missing");
  }
  const weak = marketingDeliveryBlock(d);
  if (weak) return marketingToolNo("not-ready", weak);
  const needsClient = row.clientApproval === "always"
    && cls.kind !== "shown-to-client";
  return needsClient && !e.clientApproval ? marketingToolNo("not-ready",
    "the client has not approved it") : null;
}
