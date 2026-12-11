// The asset registry: versions of characters, products and places.
// Pure functions over a list; nothing is edited in place. A lock adds
// a locked row after the stress test passes; a changed state is a
// new draft row with the next version number.
import { judgeStress } from "./lock-stress";
import type {
  AssetKind, AssetVersion, Done, Refusal, StressRecord,
} from "./lock-types";

export type Registry = readonly AssetVersion[];

const same = (id: string) => (a: AssetVersion) => a.id === id;

/** All versions of one asset, oldest first. */
export const versionsOf = (reg: Registry, id: string) =>
  reg.filter(same(id)).sort((a, b) => a.version - b.version);

/** The newest version of an asset, or undefined. */
export const latest = (reg: Registry, id: string) =>
  versionsOf(reg, id).at(-1);

/** Starts an asset as a draft, version 1. */
export function addDraft(reg: Registry, id: string, kind: AssetKind,
  state: string): Done<{ registry: Registry }> | Refusal {
  if (latest(reg, id)) return { ok: false,
    message: `asset "${id}" exists; add a new state with newState` };
  const row: AssetVersion = { id, kind, version: 1, state,
    status: "draft" };
  return { ok: true, registry: [...reg, row] };
}

/** A state change (wet, injured, new dress) is a new draft row. */
export function newState(reg: Registry, id: string, state: string):
Done<{ registry: Registry }> | Refusal {
  const cur = latest(reg, id);
  if (!cur) return { ok: false, message: `asset "${id}" is not registered` };
  const row: AssetVersion = { id, kind: cur.kind,
    version: cur.version + 1, state, status: "draft" };
  return { ok: true, registry: [...reg, row] };
}

/** Locks the newest draft once its stress record passes. The draft
 * row stays; a locked row with the next version number is added. */
export function lockAsset(reg: Registry, id: string, stress?: StressRecord):
Done<{ registry: Registry }> | Refusal {
  const cur = latest(reg, id);
  if (!cur) return { ok: false, message: `asset "${id}" is not registered` };
  if (cur.status === "locked") return { ok: false,
    message: `asset "${id}" version ${cur.version} is already locked` };
  const judged = judgeStress(cur.kind, stress);
  if (!judged.ok) return { ok: false,
    message: `asset "${id}" stays draft: ${judged.message}` };
  const row: AssetVersion = { ...cur, status: "locked", stress,
    version: cur.version + 1 };
  return { ok: true, registry: [...reg, row] };
}

/** Whether the newest version of an asset is locked. */
export const isLocked = (reg: Registry, id: string) =>
  latest(reg, id)?.status === "locked";
