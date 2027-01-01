// The chat's people made from the runner (LEDGER 4lf, 4lq): the
// client-onboarding agent and the account-manager reviewer on the
// signed-in model client, and the intake reader for uploads. Loaded
// by Node as it is (see `loadServer`), never bundled.
import path from "node:path";
import { MARKETING_SIGNUP_SERVICES } from "@payroll/contract";
import { createIntakeReader, sdkSee } from "@payroll/marketing-intake-reader";
import { logoColours } from "@payroll/marketing-intake-reader/colours";
import {
  runnerAdjustAgent, runnerConceptAgent, runnerIntakeSeats,
  runnerSceneAgent, runnerScopeAgent, runnerIntakeLooker,
  runnerConsentReader,
  chatSession, doorSession, sdkSession,
} from "@payroll/marketing-runner";
import { claudeAsk } from "../../../../tools/lib/claude-ask.mjs";
import type { SheetAsk } from "../../../../tools/lib/document-sheet.mjs";
import { modelOfAgent } from "../../../../tools/lib/seat-model.mjs";
import { withUsage } from "../../../../tools/lib/usage.mjs";

// what these calls make or judge, for the guides (4zn)
const ACTIONS = ["client-message", "client-question"];
// the delivered scene and the concepts are page work, talked over
const SCENE = ["client-message", "page-layout"];
const CONCEPT = ["client-message", "page-layout", "colour-type"];

/** The limits of one chat turn. `maxCostMicros` is what a turn is
 * expected to cost on Sonnet, never a limit (LEDGER 4ui): the measured
 * cold opening is USD 0.47 to 0.59 (docs/verification/w-briefs-*). The
 * speaker runs on Opus and is held to twice this (model-cost.ts); a
 * call over its figure is flagged, not stopped. */
export const CHAT_LIMITS = { maxTurns: 12, maxSeconds: 240,
  maxCostMicros: 590_000 };

/** The agents, each on its own model, with one turn's limits each. */
export function runnerChatPeople(
  root = path.resolve(process.cwd(), "..", "..")) {
  const cfg = { root, session: chatSession(doorSession(sdkSession(),
    { estimateUsd: 0.12, actions: ACTIONS })), limits: CHAT_LIMITS };
  const seats = runnerIntakeSeats(cfg);
  // a host replaces the log with its own notice to the team
  const watch = { read: seats.watch, notify: async (n: object) => {
    console.error(JSON.stringify({ event: "intake-safe-road", ...n }));
  } };
  return { ...seats, watch, looker: runnerIntakeLooker(cfg, seats.stats),
    second: runnerSecondSeatOf(root, seats.stats),
    reader: createIntakeReader({ see: sdkSee() }).reader,
    colours: logoColours };
}

// the knowledge pool of the service the document came in through
const POOLS: [RegExp, string][] = [[/^logo/, "logo-and-identity"],
  [/social/, "social-content"], [/^search/, "seo-geo"],
  [/^paid/, "social-campaigns"]];

/** The two seats of a document's fact sheet (4zq). */
export const runnerSheetAsk: SheetAsk = async ({ role, system, task,
  service: from, work }) => {
  // before a service is known, every one the client may be asking for
  const pool = POOLS.find(([re]) => re.test(from ?? ""))?.[1];
  const services = pool ? [pool] : [...MARKETING_SIGNUP_SERVICES];
  // a question is named as one, so that a no is never kept as work
  const asked = { model: modelOfAgent(role), system, task };
  // a sheet is read in the intake, before any brief (4su)
  return withUsage({ role, step: "fact-sheet", services,
    preBrief: true }, () => work
    ? claudeAsk({ work, ...asked })
    : claudeAsk({ channel: "document-sheet", ...asked }));
};

/** The account manager as the adjustment chat's agent. */
export function runnerAdjustAgentOf(
  root = path.resolve(process.cwd(), "..", "..")) {
  return runnerAdjustAgent({ root, session: chatSession(
    doorSession(sdkSession(), { estimateUsd: 0.12,
      actions: ACTIONS })),
    limits: CHAT_LIMITS });
}

/** The account manager as the scene chat's agent (LEDGER 4rl). */
export function runnerSceneAgentOf(
  root = path.resolve(process.cwd(), "..", "..")) {
  return runnerSceneAgent({ root, session: chatSession(
    doorSession(sdkSession(), { estimateUsd: 0.12,
      actions: SCENE })),
    limits: CHAT_LIMITS });
}

/** The account manager as the judge of the five services' scope. */
export function runnerScopeJudgeOf(
  root = path.resolve(process.cwd(), "..", "..")) {
  return runnerScopeAgent({ root, session: chatSession(
    doorSession(sdkSession(), { estimateUsd: 0.12,
      actions: ACTIONS })),
    limits: CHAT_LIMITS });
}

/** The account manager as the concept chat's agent (LEDGER 4rq). */
export function runnerConceptAgentOf(
  root = path.resolve(process.cwd(), "..", "..")) {
  // through the knowledge door (LEDGER 4sk): packs and rules go in
  return runnerConceptAgent({ root, session: chatSession(
    doorSession(sdkSession(), { estimateUsd: 0.12,
      actions: CONCEPT })),
    limits: CHAT_LIMITS });
}

/** The second seat of a client's consent: the words alone, read cold. */
export function runnerSecondSeatOf(
  root = path.resolve(process.cwd(), "..", ".."),
  stats?: Parameters<typeof runnerConsentReader>[1]) {
  // it never speaks to the client, so it is on no chat loop
  return runnerConsentReader({ root, session: doorSession(sdkSession(),
    { estimateUsd: 0.12, actions: ACTIONS }), limits: CHAT_LIMITS },
  stats);
}
