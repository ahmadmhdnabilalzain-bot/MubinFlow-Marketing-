// The seats of one intake interview (LEDGER 4lf, 5ca): the agent, the
// reviewer and the watch that reads each reply before it goes. The web
// app and the practice harness both take them from here, so neither can
// lack a check the other has.
import {
  newStats, runnerIntakeAgent, runnerIntakeReviewer,
  type IntakeAgentsConfig, type IntakeAgentStats,
} from "./intake-agents";
import { runnerIntakeWatch } from "./intake-watch";
import { runnerIntakeRuler } from "./intake-ruler";

export function runnerIntakeSeats(cfg: IntakeAgentsConfig,
  stats: IntakeAgentStats = newStats()) {
  return { stats, agent: runnerIntakeAgent(cfg, stats),
    reviewer: runnerIntakeReviewer(cfg, stats),
    watch: runnerIntakeWatch(cfg, stats),
    ruler: runnerIntakeRuler(cfg, stats) };
}
