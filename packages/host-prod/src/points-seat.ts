// The live host's seat for the points of a turn code wrote: one metered
// call by the turn's author, paid in the talk's job and filed under its
// order's service. A talk of no order is paid in the client's intake job
// and reads for every sign-up service, as the intake does; capped by job.
import { MARKETING_SIGNUP_SERVICES } from "@payroll/contract";
import {
  marketingIntakeJob, marketingPointsSeat, type MarketingPointsSeat,
  type MarketingStore,
} from "@payroll/marketing/marketing";
import { usageContext } from "../../../tools/lib/usage.mjs";
import { placeOf, servicesOf } from "./gate-seat";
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
  const at = await placeOf(store, { client: a.client,
    job: a.job, order: a.order });
  const job = at.job ?? usageContext().job ?? marketingIntakeJob(a.client);
  if (at.job && env["MF_JOBS_ROOT"]) {
    const made = await ensureJobFolder(store, env["MF_JOBS_ROOT"],
      a.client, at.job);
    if (!made.ok) throw new Error(made.message);
  }
  const service = await servicesOf(store, a.client, at.order);
  const ask = await readerOf(env, { job, channel: a.channel,
    order: at.order, preBrief: at.order ? undefined : true,
    service: service ?? MARKETING_SIGNUP_SERVICES });
  if (!ask) throw new Error("no seat is joined to give a turn's points");
  return ask({ role: a.agent,
    system: "You give the points of your own turn.", task: a.task });
};

export const joinPointsSeat = (env: Env, store: MarketingStore) =>
  void marketingPointsSeat(pointsSeatOf(env, store));
