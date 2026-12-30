// Runner: runs one agent on one task against a tool host, and
// returns the run with its usage and cost.
import type {
  MarketingAgentRun, MarketingTask, MarketingToolName,
} from "@payroll/contract";
import type { MarketingAnswer } from "./common";

/** Why the tool host refused a call. */
export type MarketingToolCode =
  | "refused" | "invalid-input" | "unknown-tool" | "unavailable";

/** The host side of the twelve tools, as a runner needs it. The host
 * knows the caller and the time; no input names either. */
export interface MarketingToolHost {
  /** Calls a tool by name with its input; the answer is data. */
  call(name: MarketingToolName, input: unknown): Promise<
    MarketingAnswer<{ output: unknown }, MarketingToolCode>>;
}

/** Why Runner refused. */
export type MarketingRunnerCode =
  | "invalid-input" | "client-mismatch" | "no-script" | "unavailable"
  /** The run never left the queue: no run exists, nothing failed. */
  | "not-started"
  /** The knowledge pool refused the job (an unknown service): the run
   * failed with its reason and is not retried (LEDGER 4tz). */
  | "pool-refused"
  /** The run is placed and still going: a later pass takes it up. */
  | "pending";

/** Runs agents. */
export interface MarketingRunner {
  /** Runs the task's agent against a tool host. A run that ends in
   * failure is still a run: its state says so. */
  run(client: string, input: {
    task: MarketingTask; tools: MarketingToolHost;
  }): Promise<MarketingAnswer<{ run: MarketingAgentRun },
    MarketingRunnerCode>>;
  /** What became of the run already placed for a task, without placing
   * one: its run, `pending` while it goes on, a refusal when it ended
   * without one. Nothing when no run was placed. Hosts that wait for
   * runs inside `run` need not have it. `since` is when the take began:
   * what failed before it, or is already on record, is not its answer. */
  collect?(client: string, task: MarketingTask, since?: string): Promise<
    MarketingAnswer<{ run: MarketingAgentRun }, MarketingRunnerCode>
    | undefined>;
}
