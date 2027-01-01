// What is open for one client now: the agents' steps, and the steps
// that wait for a person. Read from the product's own facts and the
// engine's list; nothing here is a rule.
import type { MarketingStep } from "@payroll/engine/marketing";
import { marketingDayPeriodKey } from "@payroll/contract";
import {
  marketingPeriodAt, marketingReadView, marketingConsultSteps, marketingStepsOf,
  marketingTriggers, marketingFigureSteps,
  type MarketingView,
} from "@payroll/marketing/marketing";
import type { ServicePorts } from "./types";

export type ClientWork = {
  client: string; period: string; view: MarketingView;
  /** Steps an agent takes. */
  agent: MarketingStep[];
  /** Steps that wait for a person, the client or the operator. */
  waiting: MarketingStep[];
};

const isAgent = (s: MarketingStep) => s.by !== "person" && s.by !== "client";

/** The period a client is walked in on a Gulf date: the one of its
 * plan, budget or order that holds the day; with none, the day alone
 * (a one-day period), never a month (LEDGER 4nr). */
export async function periodOf(ports: ServicePorts, client: string,
  date: string): Promise<string> {
  return await marketingPeriodAt(ports.store, client, date)
    ?? marketingDayPeriodKey(date);
}

const OVER = ["done", "blocked", "cancelled"];

/** The figures' steps not yet over, whoever owns them: the walk gives the
 * same steps, and an alarm is taken up at the next tick whatever else the
 * day holds. */
async function figureWork(ports: ServicePorts, client: string,
  period: string): Promise<{ ok: true; steps: MarketingStep[] }
  | { ok: false; message: string }> {
  const now = await ports.clock.now();
  if (!now.ok) return { ok: false, message: "the clock cannot be read" };
  const steps = await marketingFigureSteps(ports.store, client, period,
    now.instant);
  if (steps.length === 0) return { ok: true, steps };
  const t = await ports.store.list(client, "task", (x) =>
    OVER.includes(x.state));
  if (!t.ok) return { ok: false, message: t.message };
  const named = (artifact: string, key: string | undefined, by: string) =>
    `${artifact}/${key}/${by}`;
  const over = new Set(t.records.map(({ record: x }) =>
    named(x.artifact, x.key, x.agent)));
  return { ok: true, steps: steps.filter((x) =>
    !over.has(named(x.artifact, x.key, x.by))) };
}

/** Reads one client's open work, or says why it cannot be read. */
export async function readWork(ports: ServicePorts, client: string,
  period: string): Promise<{ ok: true; work: ClientWork }
  | { ok: false; message: string }> {
  const v = await marketingReadView(ports, ports.store, client, period);
  if (!v.ok) return { ok: false, message: v.message };
  const trig = await marketingTriggers(ports.store, v.view);
  const s = v.view.setupMissing
    ? { ok: true as const, steps: [] as MarketingStep[] }
    : marketingStepsOf(v.view, trig);
  if (!s.ok) return { ok: false, message: s.message };
  // a talk still open is work, whatever period it began in
  const talks = await marketingConsultSteps(ports.store, client, period,
    v.view.setupMissing);
  const figures = v.view.setupMissing
    ? { ok: true as const, steps: [] as MarketingStep[] }
    : await figureWork(ports, client, period);
  if (!figures.ok) return { ok: false, message: figures.message };
  return { ok: true, work: { client, period, view: v.view,
    agent: [...s.steps.filter(isAgent), ...figures.steps,
      ...talks.filter(isAgent)],
    waiting: s.steps.filter((x) => !isAgent(x)) } };
}

/** The agent runs a client has begun on a Gulf date. */
export async function runsOn(ports: ServicePorts, client: string,
  date: string): Promise<number | null> {
  const l = await ports.store.list(client, "agent-run");
  if (!l.ok) return null;
  const from = Date.parse(`${date}T00:00:00+04:00`);
  return l.records.filter((r) => {
    const t = Date.parse(r.record.startedAt);
    return t >= from && t < from + 86_400_000;
  }).length;
}

/** The agent runs made for the tasks of a period: what the orchestrator's
 * own bound counts. */
export async function runsIn(ports: ServicePorts, client: string,
  period: string): Promise<number | null> {
  const t = await ports.store.list(client, "task",
    (x) => x.period === period);
  const r = await ports.store.list(client, "agent-run");
  if (!t.ok || !r.ok) return null;
  const ids = new Set(t.records.map((x) => x.record.id));
  return r.records.filter((x) => ids.has(x.record.task)).length;
}
