// The lease on due actions: the Store's `leaseDue`, `returnLease` and
// `expireLeases`, each decided under the client's lock, so two callers
// never get one action.
import type { MarketingAction } from "@payroll/contract";
import {
  marketingCopy, marketingOk, type MarketingStoreOps,
} from "@payroll/marketing/marketing";
import type { Reach } from "./store-ops";
import { asRecord, columnsOf, instant, lower, no, type Refusal } from "./rules";
import type { ClientDb } from "./scope";
import { S } from "./stmts";

type Lease = Pick<MarketingStoreOps,
  "leaseDue" | "returnLease" | "expireLeases">;
type Guard = (client: unknown) => Refusal | null;
type Row = Record<string, unknown>;

const free = (a: MarketingAction): MarketingAction => {
  const { leaseUntil: _gone, ...rest } = a;
  return { ...rest, state: "stored" };
};

/** Writes an action back, one version up; gives the new version. */
async function save(db: ClientDb, id: string, a: MarketingAction) {
  const cols = columnsOf("action", a);
  const r = await db.run(S.recUpdate, "action", id, JSON.stringify(a),
    cols.unique, cols.state, cols.due, cols.lease);
  return Number(r.rows[0]!.version);
}

/** The lease operations. */
export function leaseOps(reach: Reach, guard: Guard): Lease {
  return {
    leaseDue: async (client, q) => {
      const bad = guard(client);
      if (bad) return bad;
      const now = instant(q?.now), until = instant(q?.until);
      if (Number.isNaN(now) || Number.isNaN(until) || until <= now) {
        return no("invalid-record", "now and until are timestamps, "
          + "and until is after now");
      }
      if (!Number.isInteger(q.limit) || q.limit < 1) {
        return no("invalid-record", "limit is a whole number above zero");
      }
      return reach.write(client, async (db) => {
        const due = (await db.run(S.actionsDue, now, q.limit)).rows;
        return marketingOk({ leased: await take(db, due, q.until) });
      });
    },
    returnLease: async (client, id, version) => {
      const bad = guard(client) ?? lower(id);
      if (bad) return bad;
      return reach.write(client, async (db) => {
        const row = typeof id === "string"
          ? (await db.run(S.actionGet, id)).rows[0] : undefined;
        const a = row ? asRecord(row.record) as MarketingAction : undefined;
        if (!row || !a || a.state !== "leased"
          || Number(row.version) !== version) {
          return no("lease-lost", "the lease is not held at this version");
        }
        return marketingOk({ version: await save(db, id, free(a)) });
      });
    },
    expireLeases: async (client, nowText) => {
      const bad = guard(client);
      if (bad) return bad;
      const now = instant(nowText);
      if (Number.isNaN(now)) {
        return no("invalid-record", "now is a timestamp");
      }
      return reach.write(client, async (db) => {
        const gone: string[] = [];
        for (const row of (await db.run(S.actionsEnded, now)).rows) {
          const a = asRecord(row.record) as MarketingAction;
          await save(db, String(row.key), free(a));
          gone.push(a.id);
        }
        return marketingOk({ expired: gone });
      });
    },
  };
}

async function take(db: ClientDb, due: Row[], until: string) {
  const leased: { action: MarketingAction; version: number }[] = [];
  for (const row of due) {
    const next = { ...(asRecord(row.record) as MarketingAction),
      state: "leased", leaseUntil: until } as MarketingAction;
    const version = await save(db, String(row.key), next);
    leased.push({ action: marketingCopy(next), version });
  }
  return leased;
}
