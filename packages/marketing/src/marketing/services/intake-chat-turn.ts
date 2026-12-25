// What one turn of the intake chat is made of: the owner terms a reply
// may break, what the agent and the reviewer are given, and the clock.
// Split out of `intake-chat.ts` with no change.
import {
  MARKETING_SECTORS, type MarketingIntakeChatState,
} from "@payroll/contract";
import type { MarketingFigureSources } from "./intake-chat-watch";
import { marketingOwnerTermProblem } from "../owner-terms-gate";
import {
  marketingChatMissing, marketingChatProblems, marketingChatScenario,
} from "./intake-chat-fields";
import { marketingTurnFiles } from "./intake-chat-facts";
import { marketingResearchShown } from "./intake-chat-positioning";
import { marketingSocialGuide, type MarketingSocialAnswers }
  from "./intake-chat-social";
import type {
  ChatPorts, MarketingIntakeAgentInput, MarketingIntakeReviewerInput,
} from "./intake-chat-types";

/** The owner terms a turn breaks (LEDGER 4kl, 4gl, 4qq, 4ru): what
 * the client reads (`say`) and the brief the agent keeps, each at its
 * place; null when the turn keeps them. */
export function termsOf(t: { say: string; brief?: { heading: string;
  text: string }[] | undefined }, theirs: readonly string[] = [],
  service = ""): string | null {
  const found = [marketingOwnerTermProblem(t.say, `reply:${service}`,
    theirs),
    ...(t.brief ?? []).map((b) => marketingOwnerTermProblem(
      `${b.heading}\n${b.text}`, `brief:${service}`, theirs))];
  return found.find((x) => x !== null) ?? null;
}

/** What the client itself gave, by where it came from: a sum found
 * in any of these is the client's own (5ca). */
export const sourcesOf = (st: MarketingIntakeChatState,
  form: readonly string[] = []): MarketingFigureSources => ({
  form: [...form, ...Object.keys(st.prefilled ?? {})
    .map((f) => st.floor[f]?.value ?? "")],
  message: st.turns.filter((t) => t.from === "client").map((t) => t.text),
  file: [...st.uploads.map((u) => u.summary),
    JSON.stringify(st.study ?? {})],
});
export const theirsOf = (st: MarketingIntakeChatState,
  form: readonly string[] = []): string[] =>
  Object.values(sourcesOf(st, form)).flat();

export const stamp = async (p: ChatPorts) => {
  const n = await p.clock.now();
  return n.ok ? n.instant : null;
};

export const inputOf = (st: MarketingIntakeChatState, notice?: string,
  social?: MarketingSocialAnswers, profile?: string):
MarketingIntakeAgentInput => ({
  state: st, ...(profile ? { profile } : {}),
  ...(social ? { social: marketingSocialGuide(social) } : {}),
  floorMissing: marketingChatMissing(st),
  prefilled: Object.entries(st.prefilled ?? {}).map(([field, source]) =>
    ({ field, value: st.floor[field]?.value ?? "", source })),
  open: marketingChatProblems(st, true), sectors: MARKETING_SECTORS,
  ...(st.study?.read === false ? { siteUnread: st.study.why } : {}),
  ...(st.study?.read === true ? { siteLogo: st.study.logoFound } : {}),
  ...(st.research ? { research: marketingResearchShown(st) } : {}),
  ...(st.positioning ? { positioning: st.positioning } : {}),
  turnFiles: marketingTurnFiles(st),
  ...(notice ? { notice } : {}) });

export function reviewInput(st: MarketingIntakeChatState):
MarketingIntakeReviewerInput {
  return { service: st.service,
    scenario: marketingChatScenario(st) ?? "new",
    benchmarks: st.benchmarks, directionPicked: st.directionPicked,
    assetsMissing: st.assetsMissing,
    deliverables: st.deliverables?.list ?? [],
    ...(st.needs ? { needs: st.needs } : {}),
    ...(st.materials ? { materials: st.materials } : {}),
    positioning: st.positioning,
    floor: Object.fromEntries(Object.entries(st.floor).map(([k, v]) =>
      [k, v.value])), brief: st.brief, study: st.study,
    uploads: st.uploads.map((u) => ({ name: u.name,
      summary: u.summary })) };
}

/** A thrown thing as an Error, so a failed agent or reviewer is a value. */
export const asError = (e: unknown): Error =>
  e instanceof Error ? e : new Error(String(e));
