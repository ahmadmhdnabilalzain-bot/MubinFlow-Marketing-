// Types of tools/lib/pick-lock.mjs, for the TypeScript that uses it.
export type PickRecord = {
  client: string; jobNumber: string; pick: string; order: string[];
  comments: string; by: { name: string; role: string }; print?: string;
  firstAt: string; lockedAt: string; changes: number; at: string;
};

export type OrderPick = {
  pick: string; order: string[]; turnedDown: never[]; comments: string;
  by: { name: string; role: "client" }; at: string; print?: string;
};

export type TakenPick =
  | { status: "none" | "had" | "taken" }
  | { status: "waiting"; until: string }
  | { status: "refused"; problems: string[] };

export function lockedPick(rec: PickRecord | null, now: string):
OrderPick | null;
export function takeLockedPick(file: string, rec: PickRecord | null,
  now: string): TakenPick;

/** The pick records of a store: `read` is by client and job number. */
export type PickSource = { now: () => string;
  read(client: string, jobNumber: string): Promise<PickRecord | null>;
  adjustments?(client: string, jobNumber: string):
  Promise<import("./concept-adjust-bridge.mjs").AdjustmentRecord[]> };
export function storePicks(store: {
  get(client: string, collection: string, key: string):
  Promise<{ ok: boolean; record?: unknown }> | Promise<unknown>;
}, now: () => string): Required<PickSource>;
