// The waste log in the Store: one `first-shot` record for each paid
// attempt, so the first-shot rate and the waste survive a restart.
// (LEDGER 4eb.) The tool writes a pending row, then settles it.
import {
  MarketingFirstShotRecord, type MarketingWasteCause,
} from "@payroll/contract";
import type { MarketingStore } from "../ports";
import type { FirstShotLedger, ShotRecord } from "./first-shot-types";

const keyOf = (piece: string, asset: string, attempt: number) =>
  `${piece}/${asset}/${attempt}`;

function fromRow(r: MarketingFirstShotRecord): ShotRecord {
  const { cause, fix, ...rest } = r;
  return { ...rest, ...(cause ? { cause } : {}),
    ...(fix ? { fix } : {}) };
}

/** The Store-backed waste log. */
export function marketingStoreShotLedger(store: MarketingStore):
  FirstShotLedger {
  return {
    async put(r) {
      const w = await store.create(r.client, "first-shot", { ...r });
      if (!w.ok) throw new Error(`the waste log: ${w.message}`);
    },
    async settle(client, piece, asset, attempt, to) {
      const old = await store.get(client, "first-shot",
        keyOf(piece, asset, attempt));
      if (!old.ok) return false;
      const cause = to.cause as MarketingWasteCause | undefined;
      const next = { ...old.record, outcome: to.outcome, cost: to.cost,
        ...(cause ? { cause } : {}) };
      const w = await store.replace(client, "first-shot", next,
        old.version);
      return w.ok;
    },
    async list(client) {
      const all = client === undefined
        ? await store.operatorViewClientIds() : null;
      const names = client !== undefined ? [client]
        : all?.ok ? all.clients : [];
      const rows: ShotRecord[] = [];
      for (const c of names) {
        const l = await store.list(c, "first-shot");
        if (l.ok) rows.push(...l.records.map((x) => fromRow(x.record)));
      }
      return rows.sort((a, b) => a.at.localeCompare(b.at)
        || a.attempt - b.attempt);
    },
  };
}
