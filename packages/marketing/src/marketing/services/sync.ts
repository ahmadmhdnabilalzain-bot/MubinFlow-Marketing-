// Sync: keeps what the product knows about the outside world true:
// tokens, money actually spent, what an account may do, and the files
// that may no longer be kept. It holds no rule of its own: the engine
// decides what is over budget, and a pause is a stored action that
// the action worker carries out. Sync never calls a writing method of
// a connector: it is given none.
import { marketingOk, marketingRefuse, type MarketingPorts } from "../ports";
import { marketingRefuseInternal } from "./common";
import {
  MarketingSyncAccountIn, MarketingSyncFilesIn, MarketingSyncResultsIn,
  MarketingSyncSpendIn, MarketingSyncTokensIn,
} from "./sync-input";
import { syncAccount } from "./sync-account";
import { syncDoor, syncToday } from "./sync-common";
import { syncSweep } from "./sync-library";
import { syncCompare, syncPauseClass } from "./sync-spend";
import { syncReadSpend } from "./sync-spend-read";
import { syncSpan } from "./sync-time";
import { syncRefresh, type MarketingSyncCaps } from "./sync-tokens";
import {
  MARKETING_SYNC_CONNECTOR_METHODS, type MarketingSyncAnswer,
  type MarketingSyncOptions, type MarketingSyncPorts,
} from "./sync-types";

export * from "./sync-types";
export type { MarketingSyncCaps } from "./sync-tokens";
export type { MarketingRefreshReport } from "./sync-tokens";

type In = Pick<MarketingPorts, "store" | "clock" | "audit" | "notify"
  | "files" | "rates" | "connector">;

/** The connector with only the methods Sync may call. */
function narrow(c: In["connector"]): MarketingSyncPorts["connector"] {
  const out: Record<string, unknown> = {};
  for (const m of MARKETING_SYNC_CONNECTOR_METHODS) {
    out[m] = (...a: unknown[]) => (c[m] as (...x: unknown[]) => unknown)(...a);
  }
  return out as MarketingSyncPorts["connector"];
}

/** Makes Sync over the ports it needs, the two capabilities the Store
 * and the connector ask for, and the host's options. */
export function marketingSync(
  ports: In, caps: MarketingSyncCaps, options: MarketingSyncOptions,
) {
  const p: MarketingSyncPorts = { ...ports,
    connector: narrow(ports.connector) };
  const quota = (platform: string, n: number) =>
    Promise.resolve().then(() => options.quota(platform, n))
      .then((x) => x === true).catch(() => false);
  const run = <S extends Parameters<typeof syncDoor>[0], R extends object>(
    schema: S, f: (i: never) => Promise<MarketingSyncAnswer<R>>,
  ) => async (raw: unknown): Promise<MarketingSyncAnswer<R>> => {
    try {
      const d = syncDoor(schema, raw);
      return d.ok ? await f(d.value as never) : d;
    } catch {
      return marketingRefuseInternal("something went wrong inside");
    }
  };
  return {
    /** Refreshes tokens that lapse soon, once at a time for a client. */
    refreshTokens: run(MarketingSyncTokensIn, (i: { client: string;
      ownerUserId?: string }) => syncRefresh(p, caps, options, i)),
    /** Results: refused, the contract has no record to keep them in. */
    readResults: run(MarketingSyncResultsIn, async () =>
      // contract: missing: no record holds a platform's results, so
      // nothing is read that could not be kept.
      marketingRefuse("contract-missing", "no record holds results")),
    /** Reads actual spend, compares it, pauses by a stored action. */
    syncSpend: run(MarketingSyncSpendIn, async (i: { client: string;
      period: string; ownerUserId?: string }) => {
      const cls = syncPauseClass();
      const today = await syncToday(p);
      if (!cls) return marketingRefuse("no-protective-class", "none");
      if (!today) return marketingRefuse("no-clock", "the clock is down");
      const span = syncSpan(i.period, today);
      if (!span) return marketingRefuse("bad-input", "a future period");
      const read = await syncReadSpend(p, quota, i.client, i.period, span);
      const found = await syncCompare(p, cls, options.spendTolerance,
        i.client, i.period, i.ownerUserId);
      return found ? marketingOk({ read, found })
        : marketingRefuse("port-failed", "the records cannot be read");
    }),
    /** Refreshes what each platform says the account may do. */
    syncAccount: run(MarketingSyncAccountIn, async (i: { client: string;
      ownerUserId?: string }) => {
      const report = await syncAccount(p, quota, i.client, i.ownerUserId);
      return report ? marketingOk({ report })
        : marketingRefuse("port-failed", "no connections");
    }),
    /** Moves media out of the library and removes what may not stay. */
    sweepFiles: run(MarketingSyncFilesIn, async (i: { client: string;
      leftOn?: string }) => {
      const report = await syncSweep(p, options, i.client, i.leftOn);
      return report ? marketingOk({ report })
        : marketingRefuse("port-failed", "the library cannot be read");
    }),
  };
}

/** Sync as made. */
export type MarketingSync = ReturnType<typeof marketingSync>;
