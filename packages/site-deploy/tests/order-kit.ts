// A paid or unpaid website order on a fake clock, for the order rules.
import { passRound } from "../../marketing/tests/marketing/adjust-kit";
import {
  marketingAskAdjustment,  marketingLogIn,
  marketingMemoryStore, marketingOpenJob, type MarketingJobEnv,
} from "@payroll/marketing/marketing";
import {
  runScheduler, storeOrderWatch, type SchedulerDeps, type StepSaid,
} from "../src";
import { marketingMemoryChannel } from "@payroll/marketing/marketing";

export const C = "demo-bakery", OP = "operator-own", ORDER = "demo-bakery-o1";
export const H = 3_600_000, DAY = 24 * H;
const sys = { kind: "system", id: "test" } as const;

export async function orderWorld(paid: boolean) {
  const store = marketingMemoryStore();
  let skew = 0, t = 0;
  const now = () => new Date(Date.UTC(2026, 11, 1, 9, 0, 0) + skew
    + 1000 * t++).toISOString();
  const env: MarketingJobEnv = { store, now };
  await store.create(OP, "client-number", { client: OP, n: 7, owner: C,
    at: now() });
  await store.create(C, "client-file", { client: C, number: "C-0007",
    strict: true, createdAt: now() });
  await store.create(C, "signup-order", { id: ORDER, client: C,
    period: { start: "2026-12-01", end: "2026-12-30", days: 30 },
    tier: "website", lines: [{ kind: "service", description: "Site",
      quantity: 1, unitFils: 100, netFils: 100 }], netFils: 100,
    grossFils: 100, 
    state: paid ? "paid" : "awaiting-payment",
    ...(paid ? { paidAt: now() } : {}), notices: [], createdAt: now() });
  const j = await marketingOpenJob(env, { client: C, kind: "website",
    title: "Site", order: ORDER, by: sys });
  const job = j.ok ? j.job.number : "";
  const said: { v: StepSaid } = { v: { waiting: true, owes: {
    en: "answer our questions", ar: "الإجابة عن أسئلتنا" },
  waitingSince: now(), lastClientActionAt: now() } };
  const records = new Map<string, string>();
  const channel = marketingMemoryChannel();
  const deps: SchedulerDeps = { env, channel,
    records: { get: async <T>(c: string, k: string) => {
      const v = records.get(`${c}|${k}`);
      return v === undefined ? undefined : JSON.parse(v) as T; },
    put: async (c, k, v) => { records.set(`${c}|${k}`,
      JSON.stringify(v)); },
    list: async <T>(c: string) => [...records]
      .filter(([k]) => k.startsWith(`${c}|`)).map(([k, v]) =>
        ({ key: k.slice(c.length + 1), value: JSON.parse(v) as T })) },
    emailOf: async () => "owner@demobakery.example",
    clients: async () => [C], liveInput: async () => null,
    http: async () => { throw new Error("no site"); },
    orders: storeOrderWatch(store, async () => said.v) };
  const run = () => runScheduler(deps);
  const jump = (ms: number) => { skew += ms; };
  /** The client acts now: the order no longer waits. */
  const act = () => { said.v = { ...said.v, waiting: false,
    lastClientActionAt: now() }; };
  /** The host says the order is not to be closed for silence. */
  const keepOpen = () => { const real = deps.orders!;
    deps.orders = { ...real, facts: async (c) => (await real.facts(c))
      .map((f) => ({ ...f, keepOpen: true })) }; };
  /** A round asked and done by the agent, now. */
  const round = async () => {
    const a = await marketingAskAdjustment(env, sys, { client: C,
      jobNumber: job, request: "change the hero" });
    if (!a.ok) throw new Error(a.message);
    await passRound(env,
      { client: C, jobNumber: job,
      round: a.round }, "done");
  };
  return { store, env, job, run, jump, act, keepOpen, round, channel, said,
    deps, records, logIn: marketingLogIn };
}
