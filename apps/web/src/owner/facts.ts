// What the builders read: plain facts about the business, gathered by
// the server from the product's own records and handed over whole, so
// that a dataset is a pure function of them (and a test can plant its
// own). Nothing here can write.
import type { Alert, HealthSnapshot } from "@payroll/marketing-watch";
import type { ClientRow, ClientView, TaskRow }
  from "../server/data/types";
import type { CostsView } from "../server/data/costs";
import type { FirstShotView } from "../server/data/first-shot";
import type { StandingRow } from "../server/data/standing";

export type OrderFact = {
  id: string; client: string; tier: string; service: string | null;
  start: string; end: string; state: string; paidAt: string | null;
  /** The stage its work has reached, when the record says; else the
   * client's. */
  stage?: string | null;
};
export type RunFact = {
  id: string; client: string; task: string; agent: string;
  model: string; state: string; day: string; costMicros: number;
  failed: boolean;
};
export type CostFact = {
  client: string; order: string | null; kind: string | null;
  agent: string | null; provider: string; day: string;
  costMicros: number;
};
export type SupportFact = {
  id: string; client: string; kind: "stuck" | "complaint";
  subject: string; state: string; at: string; channel: string | null;
};
export type TaskFact = TaskRow & { client: string; stage: string };
export type RuleFact = { id: string; title: string; grade: string;
  cls: string; evidence: string[] };
export type HealthFact = { snapshot: HealthSnapshot; alerts: Alert[];
  parts?: { at: string; parts: { id: string; state: string;
    note: string }[] } };

export type Facts = {
  /** The instant the facts were read, ISO. */
  asOf: string;
  clients: ClientRow[];
  views: Record<string, ClientView>;
  tasks: TaskFact[];
  orders: OrderFact[];
  runs: RunFact[];
  costs: CostFact[];
  /** Support-form entries and complaints (LEDGER 4rt). */
  support: SupportFact[];
  standing: StandingRow[];
  firstShot: FirstShotView | null;
  costTable: CostsView | null;
  health: HealthFact | null;
  /** The seats of the agency: one id each. */
  agents: string[];
  rules: RuleFact[];
};

export const STAGES = ["onboarding", "strategy", "planning",
  "production", "execution", "reporting", "optimisation",
  "operations"] as const;

export const emptyFacts = (asOf: string): Facts => ({ asOf, clients: [],
  views: {}, tasks: [], orders: [], runs: [], costs: [], support: [],
  standing: [], firstShot: null, costTable: null, health: null, agents: [],
  rules: [] });
