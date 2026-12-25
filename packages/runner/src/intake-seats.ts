// The seats of one intake interview (LEDGER 4lf, 5ca): the agent, the
// reviewer and the watch that reads each reply before it goes. The web
// app and the practice harness both take them from here, so neither can
// lack a check the other has.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  newStats, runnerIntakeAgent, runnerIntakeReviewer,
  type IntakeAgentsConfig, type IntakeAgentStats,
} from "./intake-agents";
import { runnerIntakeWatch } from "./intake-watch";
import { runnerIntakeRuler } from "./intake-ruler";

/** Whoever talks to the client is on the account manager's model (5bn),
 * whatever the host names. */
export const speakerModel = (root: string): string => {
  const m = (JSON.parse(readFileSync(join(root, "org", "runtime.json"),
    "utf8")) as { models: Record<string, string> })
    .models["account-manager"];
  if (!m) throw new Error("org/runtime.json names no account manager");
  return m;
};

export function runnerIntakeSeats(cfg: IntakeAgentsConfig,
  stats: IntakeAgentStats = newStats()) {
  const speaker = { ...cfg, model: speakerModel(cfg.root) };
  return { stats, agent: runnerIntakeAgent(speaker, stats),
    reviewer: runnerIntakeReviewer(cfg, stats),
    watch: runnerIntakeWatch(cfg, stats),
    ruler: runnerIntakeRuler(cfg, stats) };
}
