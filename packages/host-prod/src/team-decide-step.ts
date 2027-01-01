// The runner's turn of team-decide.ts: which seat model it asks, and how
// the owner is reached. While the review is held (4ts) nothing is asked,
// so a matter stays on the queue.
import path from "node:path";
import { pathToFileURL } from "node:url";
import type { ProdHost } from "./build";
import { withOrderFile } from "../../../tools/lib/sector-bar-door.mjs";
import { orderFileOf } from "./job-usage";
import { askRetry } from "./launch-held";
import { readerOf, REPO } from "./model-ask";
import type { Seat } from "./team-decide";
import type { jobsEnv, RunnerStep } from "./runner-steps";
import { decideMatters, type DecideDeps } from "./team-decide";

/** The seat for a client's matter of one service. */
export type TeamSeat = (client: string, service: string) =>
  Promise<Seat | null>;
type Env = Record<string, string | undefined>;
type Config = { loopConfig: () => { reviewHold?: { held?: boolean } } };

export async function hostTeamSeat(env: Env): Promise<TeamSeat> {
  const c = await import(pathToFileURL(path.join(REPO,
    "tools/lib/gen-loop-config.mjs")).href) as Config;
  return async (client, service) => {
    // a config with no switch is held
    if (c.loopConfig().reviewHold?.held !== false) return null;
    const read = await readerOf(env, { job: `INT-team-${client}`,
      channel: "team-queue", service });
    if (!read) return null;
    // a website matter's sector guide is opened from the client's order
    const file = service === "website" ? orderFileOf(client) : undefined;
    const seat: Seat = async (a) => {
      const ask = () => read({ role: a.seat, system: a.system,
        task: a.task });
      return { text: await (file ? withOrderFile(file, ask) : ask()) };
    };
    return seat;
  };
}

export function teamDecideStep(h: ProdHost,
  envOf: () => ReturnType<typeof jobsEnv>, seat: TeamSeat): RunnerStep {
  return { id: "team-decide", agent: "managing-director",
    everyMs: 5 * 60_000, run: () => {
    const env = envOf(), at = h.time.iso();
    // the door reads for the order's service; a matter with no order
    // is read as the website's
    const of = async (client: string, order?: string) => {
      const o = order === undefined ? undefined
        : await h.ports.store.get(client, "signup-order", order);
      return seat(client, (o?.ok && o.record.service) || "website");
    };
    return decideMatters({ records: env.records, at, seat: of,
      host: env.host, store: h.ports.store, retry: askRetry,
      owner: async (client, about) => {
        const tell = env.ports.tellOperations;
        if (!tell) throw new Error("the owner cannot be reached: no mail");
        await tell({ id: `owner/${client}/${about.join("/")}`,
          subject: `ALARM, for the owner: ${about.join(" ")}`,
          text: `${client}: a matter of money or law waits for you.` });
      } });
  } };
}
