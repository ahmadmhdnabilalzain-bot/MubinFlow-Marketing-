// What the pages are given: plain data, made from the product's own
// records through its ports. Nothing here is a screen.
import type { RunNote } from "../kit";

export type Waiting = {
  kind: "action" | "document" | "blocked-task"; id: string;
  for: "client" | "operator"; what: string; why: string;
};

export type ClientRow = {
  client: string; nameEn: string; nameAr: string; sector: string;
  stage: string; documents: number; waiting: Waiting[];
  waitingFor: { client: number; operator: number };
  lastAct: { at: string; kind: string; who: string } | null;
};

export type Review = { by: string; verdict: string; note?: string };

export type DocRow = {
  artifact: string; name: string; version: number; status: string;
  stage: string; author: string; date: string; reviews: Review[];
  signOff?: { by: string; date: string };
  clientApproval?: { by: string; at: string; proof: string };
  released: boolean;
};

export type DocFull = DocRow & {
  body: Record<string, unknown>; versions: number[];
};

export type TaskRow = {
  id: string; agent: string; artifact: string; step: string;
  version: number; state: string; todo: string; createdAt: string;
  blockedReason?: string; startedAt?: string; endedAt?: string;
  costMicros: number; notes: RunNote[]; refused: number; calls: number;
  /** Ids of the tasks whose time overlapped this one's. */
  beside: string[];
};

export type LookRow = {
  task: string; n: number; address: string; view: string;
  whose: string; at: string; pictures: string[];
};

export type CostView = {
  runsMicros: number; entriesAed: number; entries: number;
  byAgent: { agent: string; micros: number; runs: number }[];
};

export type ClientView = {
  client: string; nameEn: string; nameAr: string; sector: string;
  documents: DocRow[]; waiting: Waiting[]; tasks: TaskRow[];
  looks: LookRow[]; cost: CostView;
  /** Whether Arabic may be proposed and made, on what ground, with its
   * evidence (`LEDGER.md` 4bm): the operator's. */
  arabic: { allowed: boolean; ground: string; evidence: string };
  audit: { at: string; kind: string; who: string }[];
};
