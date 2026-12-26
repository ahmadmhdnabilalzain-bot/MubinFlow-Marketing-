// The signed intake (LEDGER 4lm, 4lq): the chat's floor and draft
// brief with the website study attached, the reviewer's recorded yes
// and the client's confirmation, signed by the client-onboarding
// agent. A pure function of the chat's record.
import { createHash } from "node:crypto";
import {
  marketingLogoSignProblems, MarketingSignedIntake,
  type MarketingIntakeChatState,
} from "@payroll/contract";
import {
  marketingChatProblems, marketingChatReviewed, marketingChatScenario,
} from "./intake-chat-fields";
import { marketingNotAvailable } from "./intake-needs";

/** The signed intake of a confirmed chat, or the reasons it cannot be
 * made: a floor fact missing, no survey for an upgrade, no reviewer's
 * yes for the brief as it now stands, no confirmation. */
export function marketingSignIntake(st: MarketingIntakeChatState,
  at: string): { ok: true; signed: MarketingSignedIntake }
  | { ok: false; problems: string[] } {
  const problems = marketingChatProblems(st);
  if (!marketingChatReviewed(st)) {
    problems.push("no recorded yes of the reviewer for this brief");
  }
  if (st.status === "open" || st.confirmedAt === undefined) {
    problems.push("the client has not confirmed the intake");
  }
  problems.push(...marketingLogoSignProblems(st.brandSource));
  const scenario = marketingChatScenario(st);
  if (problems.length > 0 || st.confirmedAt === undefined || !scenario) {
    return { ok: false, problems };
  }
  const parsed = MarketingSignedIntake.safeParse({
    artifact: "client-brief", service: st.service, scenario,
    client: st.client, order: st.order, version: 2,
    signedBy: "client-onboarding", signedAt: at,
    clientConfirmedAt: st.confirmedAt, floor: st.floor,
    brief: { ...st.brief, ...marketingNotAvailable(st) },
    ...(st.needs ? { needs: st.needs } : {}),
    ...(st.materials ? { materials: st.materials } : {}),
    benchmarks: st.benchmarks,
    assetsMissing: st.assetsMissing, deliverables: st.deliverables,
    uploads: st.uploads, brandSource: st.brandSource,
    ...(st.positioning ? { positioning: st.positioning } : {}),
    ...(st.actions ? { actions: st.actions } : {}),
    sector: st.sector, sectorWords: st.sectorWords,
    ...(st.sectorNew ? { sectorNew: true } : {}),
    ...(st.noLogoConfirmedAt ? { noLogoConfirmedAt:
      st.noLogoConfirmedAt } : {}),
    websiteStudy: st.study, review: st.review,
    transcript: { turns: st.turns.length, sha256: createHash("sha256")
      .update(JSON.stringify(st.turns)).digest("hex") } });
  return parsed.success ? { ok: true, signed: parsed.data }
    : { ok: false, problems: parsed.error.issues.map((i) =>
      `${i.path.join(".")}: ${i.message}`) };
}
