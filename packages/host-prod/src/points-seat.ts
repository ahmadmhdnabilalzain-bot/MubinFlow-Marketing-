// The live host's seat for the points of a turn code wrote: one metered
// call by the turn's author, in the client's own job folder, capped.
import {
  marketingPointsSeat, type MarketingPointsSeat,
} from "@payroll/marketing/marketing";
import { readerOf } from "./model-ask";

const STAND_IN = Symbol.for("mf.points-seat");

export const pointsSeatOf = (env: Record<string, string | undefined>):
  MarketingPointsSeat => async (a) => {
  // a test run's stand-in seat (tools/lib/points-stand-in.mjs)
  const stood = (globalThis as { [k: symbol]: unknown })[STAND_IN] as
    ((q: typeof a) => Promise<{ text: string }>) | undefined;
  if (stood) return (await stood(a)).text;
  const { agent, task, channel } = a;
  const ask = await readerOf(env, { service: "social", channel });
  if (!ask) throw new Error("no seat is joined to give a turn's points");
  return ask({ role: agent, system: "You give the points of your own turn.",
    task });
};

export const joinPointsSeat = (env: Record<string, string | undefined>) =>
  void marketingPointsSeat(pointsSeatOf(env));
