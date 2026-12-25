// The host's page writers. While the review is held (4ts) nothing is
// asked of any model: there is no page, so the step tells the team.
import path from "node:path";
import { pathToFileURL } from "node:url";
import { askOf, readerOf, REPO } from "./model-ask";
import type { ReadBack } from "./read-back-order";
import { checkedPage } from "./read-back-talk";
import type { Seat } from "./read-back-website";

type Env = Record<string, string | undefined>;
type Config = { loopConfig: () => { reviewHold?: { held?: boolean } } };
/** Each client's asking is metered and capped on its own. */
export const readBackJob = (client: string) => ({
  job: `INT-read-back-${client}`, capEnv: "MARKETING_READBACK_CAP_USD" });

export async function hostReadBack(env: Env): Promise<ReadBack> {
  const c = await import(pathToFileURL(path.join(REPO,
    "tools/lib/gen-loop-config.mjs")).href) as Config;
  // a config with no switch is held
  const held = () => c.loopConfig().reviewHold?.held !== false;
  const dir = env["MARKETING_ORDERS_DIR"];
  const seatOf = (client: string): Seat => async (a) => {
    const read = await readerOf(env,
      { ...readBackJob(client), channel: "read-back" });
    if (!read) throw new Error("no read-back seat: MF_JOBS_ROOT");
    return { text: await read({ role: a.seat, system: a.system,
      task: a.task }) };
  };
  return { ...(dir ? { orders: { dir,
    seat: (c) => held() ? null : seatOf(c) } } : {}),
  page: async (o) => {
    if (held()) return null;
    const job = readBackJob(o.client);
    const write = await askOf(env, { ...job, service: "website" });
    const check = await readerOf(env, { ...job, channel: "read-back" });
    if (!write || !check) return null;
    return checkedPage(o, { write, check },
      () => new Date().toISOString());
  } };
}
