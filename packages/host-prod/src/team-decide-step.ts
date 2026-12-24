// The runner's turn of team-decide.ts: which seat model it asks, and how
// the owner is reached. While the review is held (4ts) nothing is asked,
// so a matter stays on the queue.
import path from "node:path";
import { pathToFileURL } from "node:url";
import type { ProdHost } from "./build";
import { readerOf, REPO } from "./model-ask";
import type { Seat } from "./read-back-website";
import type { jobsEnv, RunnerStep } from "./runner-steps";
import { decideMatters, type DecideDeps } from "./team-decide";
import { teamFixes } from "./team-fixes";

export type TeamSeat = DecideDeps["seat"];
type Env = Record<string, string | undefined>;
type Config = { loopConfig: () => { reviewHold?: { held?: boolean } } };

const repoConfig = () => import(pathToFileURL(path.join(REPO,
  "tools/lib/gen-loop-config.mjs")).href) as Promise<Config>;

export async function hostTeamSeat(env: Env, config = repoConfig,
  reader = readerOf): Promise<TeamSeat> {
  const c = await config();
  return async (client) => {
    // a config with no switch is held
    if (c.loopConfig().reviewHold?.held !== false) return null;
    const read = await reader(env, { job: `INT-team-${client}` });
    if (!read) return null;
    const seat: Seat = async (a) => ({ text: await read({ role: a.seat,
      system: a.system, task: a.task }) });
    return seat;
  };
}

export function teamDecideStep(h: ProdHost,
  envOf: () => ReturnType<typeof jobsEnv>, seat: TeamSeat,
  rejoin: (client: string) => Promise<void>): RunnerStep {
  return { id: "team-decide", everyMs: 5 * 60_000, run: () => {
    const env = envOf(), at = h.time.iso();
    return decideMatters({ records: env.records, at, seat,
      host: env.host,
      fixes: teamFixes({ records: env.records, rejoin,
        restart: process.env["MARKETING_SERVICE_RESTART"] }),
      owner: async (client, about) => {
        const tell = env.ports.tellOperations;
        if (!tell) throw new Error("the owner cannot be reached: no mail");
        await tell({ id: `owner/${client}/${about.join("/")}`,
          subject: `ALARM, for the owner: ${about.join(" ")}`,
          text: `${client}: a matter of money or law waits for you.` });
      } });
  } };
}
