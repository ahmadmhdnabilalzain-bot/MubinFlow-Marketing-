// Right first time (LEDGER 4eb): what a paid call needs before it is
// made, and what is kept of every paid attempt. The shapes are shared
// by the tool (`media_make`), the media package's gate and the report.
import type { MarketingWasteCause } from "@payroll/contract";

/** What must be confirmed before money is spent on an asset. */
export const MARKETING_FIRST_SHOT_NEEDS = ["brief", "colours", "words", "sizes",
  "rights"] as const;
export type FirstShotNeed = (typeof MARKETING_FIRST_SHOT_NEEDS)[number];

const ALL = MARKETING_FIRST_SHOT_NEEDS;
/** The needs of each kind of asset of a generation plan. */
export const MARKETING_FIRST_SHOT_NEEDS_BY_KIND: Record<string,
  readonly FirstShotNeed[]> = {
  picture: ALL, "film-from-still": ALL, "film-from-words": ALL,
  voice: ["brief", "words", "rights"],
  music: ["brief", "sizes", "rights"],
  effects: ["brief", "sizes", "rights"] };

/** One paid call as the gate reads it, before it is made. */
export type ShotSpec = {
  piece: string; asset: string; agent: string; service: string;
  kind: string; provider: string; model: string; prompt: string;
  /** The size or length the plan states, as written. */
  size?: string; references: string[];
  /** The needs the signed plan confirms. */
  confirmed: FirstShotNeed[];
};

/** The gate's answer: a ticket for one call, or what is missing. */
export type ShotAnswer =
  | { ok: true; ticket: string }
  | { ok: false; missing: string[]; message: string };

/** The heavier gate the media package supplies (rules, prompt lint,
 * locks, route); the tool asks it after its own checks. */
export interface MarketingFirstShot {
  admit(client: string, spec: ShotSpec): Promise<ShotAnswer>;
}

/** Where one paid attempt ended. */
export type ShotOutcome = "pending" | "used" | "waste";

/** One paid attempt, kept for the waste log and the first-shot rate. */
export type ShotRecord = {
  client: string; piece: string; asset: string; attempt: number;
  agent: string; service: string; kind: string;
  /** Millionths of a dollar: the estimate, then what was charged. */
  estimate: number; cost: number; outcome: ShotOutcome;
  cause?: MarketingWasteCause; fix?: string; at: string;
};

type Maybe<T> = T | Promise<T>;

/** The waste log: in memory by default; `marketingStoreShotLedger`
 * binds it to the Store, so it survives a restart. */
export interface FirstShotLedger {
  put(r: ShotRecord): Maybe<void>;
  settle(client: string, piece: string, asset: string, attempt: number,
    to: Pick<ShotRecord, "outcome" | "cost" | "cause">): Maybe<boolean>;
  list(client?: string): Maybe<ShotRecord[]>;
}

/** An in-memory waste log. */
export function marketingMemoryShotLedger(): FirstShotLedger {
  const rows: ShotRecord[] = [];
  const is = (c: string, p: string, a: string, n: number) =>
    (r: ShotRecord) => r.client === c && r.piece === p && r.asset === a
      && r.attempt === n;
  return {
    put: (r) => { rows.push({ ...r }); },
    settle(c, p, a, n, to) {
      const i = rows.findIndex(is(c, p, a, n));
      if (i < 0) return false;
      const { cause, ...rest } = to;
      rows[i] = { ...rows[i]!, ...rest, ...(cause ? { cause } : {}) };
      return true;
    },
    list: (c) => rows.filter((r) => c === undefined || r.client === c)
      .map((r) => ({ ...r })),
  };
}
