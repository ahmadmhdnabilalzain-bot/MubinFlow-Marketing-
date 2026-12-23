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
/** One support-form entry (LEDGER 4rm): what it is about, the seat it
 * went to, and where it stands (answered, with the owner, or open). */
export type EntryFact = { id: string; client: string; topic: string;
  at: string; seat: string; forward: string; subject: string;
  stands: "open" | "answered" | "owner" };
/** A matter that needs the owner's decision (LEDGER 4td). */
export type DecisionFact = { id: string; client: string; topic: string;
  at: string; promisedDays: number; subject: string; state: string };
/** An item of the operations inbox (what the operator is told). */
export type InboxFact = { id: string; client: string; kind: string;
  refersTo: string; at: string; read: boolean };
export type TaskFact = TaskRow & { client: string; stage: string };
export type RuleFact = { id: string; title: string; grade: string;
  cls: string; evidence: string[] };
export type HealthFact = { snapshot: HealthSnapshot; alerts: Alert[];
  parts?: { at: string; parts: { id: string; state: string;
    note: string }[] } };

/** A website order that is not working: who it waits for, and why. */
export type WaitFact = { client: string; order: string; step: string;
  who: "client" | "owner" | "team" | "time"; why: string; since: string };

export type Facts = {
  /** The instant the facts were read, ISO. */
  asOf: string;
  clients: ClientRow[];
  views: Record<string, ClientView>;
  tasks: TaskFact[];
  orders: OrderFact[];
  waits?: WaitFact[];
  runs: RunFact[];
  costs: CostFact[];
  /** Support-form entries and complaints (LEDGER 4rt). */
  support: SupportFact[];
  entries: EntryFact[];
  decisions: DecisionFact[];
  inbox: InboxFact[];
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
  views: {}, tasks: [], orders: [], waits: [], runs: [], costs: [], support: [],
  entries: [], decisions: [], inbox: [], standing: [], firstShot: null,
  costTable: null, health: null, agents: [],
  rules: [] });
