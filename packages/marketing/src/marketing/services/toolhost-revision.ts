// A new version of a returned document: the maker's answers to the open
// blocking points are checked, and the version takes up what the host
// keeps: the ledger, the count of returns, the sections it changed and
// the reviews of reviewers who agreed and need not be asked again.
import { MARKETING_AGENTS } from "@payroll/contract";
import type {
  MarketingArtifactSubmitInput, MarketingEnvelope,
  MarketingSignoffDecideInput,
} from "@payroll/contract";
import {
  marketingCarryOver, marketingChangedSections,
  marketingStrayAnswers, marketingUnanswered,
} from "@payroll/engine/marketing";
import { MARKETING_TALK_ROUNDS } from "@payroll/contract";
import { marketingRefuse, type MarketingStoreOps } from "../ports";
import { marketingToolEscalate } from "./toolhost-misc";
import { marketingFindDoc, marketingRunAt } from "./toolhost-moves";
import type { MarketingToolEnv } from "./toolhost-types";

type Revision = Partial<Omit<MarketingEnvelope, "status">>;
const bad = (m: string) => marketingRefuse("unanswered-points", m);

/** What the host sets on a new version of a document that was sent
 * back, or a refusal. Nothing for a first version or a version of a
 * document that was signed off. */
export async function marketingRevision(env: MarketingToolEnv,
  tx: MarketingStoreOps, i: MarketingArtifactSubmitInput):
  Promise<Revision | ReturnType<typeof bad>> {
  const e = i.document.envelope;
  const { run } = env;
  const ref = { artifact: e.artifact, version: e.version - 1 };
  const got = run.step.kind === "submit" && e.version > 1
    ? await marketingFindDoc(tx, run.client, ref, marketingRunAt(run)) : null;
  const before = got?.record;
  // a draft of a returned version still holds what was handed back
  const held = before?.envelope.status === "draft"
    && before.envelope.ledger !== undefined;
  if (!before || (before.envelope.status !== "changes-requested" && !held)) {
    return {};
  }
  const told = (e.answers ?? []).map((a) => a.point);
  const stray = marketingStrayAnswers(before.envelope, told);
  if (stray.length > 0) {
    return bad(`the answers name ${stray.join(", ")}, which is not an `
      + "open point");
  }
  const left = marketingUnanswered(before.envelope, told);
  if (left.length > 0) {
    return bad("answer every open point and note in `answers` (the point "
      + `and what was done, or why not): ${left.join(", ")}`);
  }
  const changed = [...new Set([...(held ? before.envelope.changed ?? [] : []),
    ...marketingChangedSections(before.body, i.document.body)])];
  const kept = marketingCarryOver(before.envelope, changed, e.date);
  const { status: _s, ...rest } = kept;
  return { ...rest, reviews: i.as === "for-review" ? kept.reviews : [] };
}

/** On a third return the points go up as talks (talks-b). A signer with
 * no seat above it also tells the operator. Returns a refusal when that
 * could not be done; null otherwise. */
export async function marketingThirdReturn(env: MarketingToolEnv,
  i: MarketingSignoffDecideInput) {
  if (i.decision !== "return" || i.kind !== "sign-off") return null;
  const got = await marketingFindDoc(env.ports.store, env.run.client,
    i.ref, marketingRunAt(env.run));
  if (!got || (got.record.envelope.returns ?? 0)
    < MARKETING_TALK_ROUNDS) return null;
  const lead = MARKETING_AGENTS.find((a) => a.id === env.run.agent)
    ?.reportsTo ?? null;
  if (lead !== null) return null;
  const r = await marketingToolEscalate(env, { client: env.run.client,
    to: "person", reason: "conflict", ref: i.ref, urgent: false,
    summary: "A third return of this document: its points have gone up "
      + "to be ruled on." });
  return r.ok ? null : r;
}
