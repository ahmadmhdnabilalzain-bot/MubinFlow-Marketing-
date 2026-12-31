// The live host's seat for the points of a turn code wrote: one metered
// call by the turn's author, charged to the job the talk belongs to, else
// the run it happens in, else the client's intake job; capped by the job.
import {
  marketingIntakeJob, marketingPointsSeat, type MarketingPointsSeat,
  type MarketingStore,
} from "@payroll/marketing/marketing";
import { usageContext } from "../../../tools/lib/usage.mjs";
import { ensureJobFolder } from "./job-usage";
import { readerOf } from "./model-ask";

type Env = Record<string, string | undefined>;
const STAND_IN = Symbol.for("mf.points-seat");

export const pointsSeatOf = (env: Env, store: MarketingStore):
  MarketingPointsSeat => async (a) => {
  // a test run's stand-in seat (tools/lib/points-stand-in.mjs)
  const stood = (globalThis as { [k: symbol]: unknown })[STAND_IN] as
    ((q: typeof a) => Promise<{ text: string }>) | undefined;
  if (stood) return (await stood(a)).text;
  const job = a.job ?? usageContext().job ?? marketingIntakeJob(a.client);
  if (a.job && env["MF_JOBS_ROOT"]) {
    const made = await ensureJobFolder(store, env["MF_JOBS_ROOT"],
      a.client, a.job);
    if (!made.ok) throw new Error(made.message);
  }
  const ask = await readerOf(env, { service: "social", job,
    channel: a.channel });
  if (!ask) throw new Error("no seat is joined to give a turn's points");
  return ask({ role: a.agent,
    system: "You give the points of your own turn.", task: a.task });
};

export const joinPointsSeat = (env: Env, store: MarketingStore) =>
  void marketingPointsSeat(pointsSeatOf(env, store));
