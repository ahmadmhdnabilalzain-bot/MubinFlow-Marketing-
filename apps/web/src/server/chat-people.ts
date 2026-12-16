// The chat's people made from the runner (LEDGER 4lf, 4lq): the
// client-onboarding agent and the account-manager reviewer on the
// signed-in model client, and the intake reader for uploads. Loaded
// by Node as it is (see `loadServer`), never bundled.
import path from "node:path";
import { createIntakeReader, sdkSee } from "@payroll/marketing-intake-reader";
import {
  newStats, runnerIntakeAgent, runnerIntakeReviewer, sdkSession,
} from "@payroll/marketing-runner";

/** The agents on `model`, with the limits of one turn each. */
export function runnerChatPeople(model: string,
  root = path.resolve(process.cwd(), "..", "..")) {
  const stats = newStats();
  const cfg = { root, session: sdkSession(), model,
    limits: { maxTurns: 12, maxSeconds: 240, maxCostMicros: 400_000 } };
  return { stats, agent: runnerIntakeAgent(cfg, stats),
    reviewer: runnerIntakeReviewer(cfg, stats),
    reader: createIntakeReader({ see: sdkSee(model) }).reader };
}
