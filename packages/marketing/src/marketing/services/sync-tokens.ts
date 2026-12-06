// Tokens: each linked connection is refreshed before it lapses, by the
// connector (which alone opens a token), under a run lease so that two
// runs never refresh one connection at once. A refresh that fails for
// good marks the connection lapsed and tells the person who must act,
// once. No token is read here and none is ever put in an answer.
import { randomUUID } from "node:crypto";
import type { MarketingConnection } from "@payroll/contract";
import { marketingOk, marketingRefuse, type MarketingLinkCapability,
  type MarketingWorkerCapability } from "../ports";
import { marketingKeyedId } from "./common";
import {
  syncAudit, syncKey, syncOwner, syncTellOperator, syncTellOwner,
  syncToday,
} from "./sync-common";
import type {
  MarketingSyncAnswer, MarketingSyncOptions, MarketingSyncPorts,
} from "./sync-types";

/** What became of one connection's refresh. */
export type MarketingRefreshOutcome =
  | "refreshed" | "not-due" | "retry-later" | "lapsed";

/** What a refresh run did, by platform. */
export type MarketingRefreshReport = {
  platform: string; outcome: MarketingRefreshOutcome }[];

/** The capabilities Sync is given: linking to refresh, and the
 * worker's only for the Store's run lease (never a writing call). */
export type MarketingSyncCaps = {
  link: MarketingLinkCapability; worker: MarketingWorkerCapability;
};

const TRANSIENT = ["rate-limited", "platform-error"];
const DAY = 86_400_000;

function due(c: MarketingConnection, today: string, margin: number) {
  if (c.state !== "linked") return false;
  if (!c.lapsesOn) return true; // unknown: the cautious answer
  return Date.parse(c.lapsesOn) - margin * DAY <= Date.parse(today);
}

async function lapse(
  p: MarketingSyncPorts, client: string, platform: string, code: string,
  owner: string | undefined,
): Promise<void> {
  const got = await p.store.get(client, "connection", platform);
  if (!got.ok || got.record.state !== "linked") return;
  const was = got.record;
  const next = { ...was, state: "lapsed" as const };
  await p.store.replace(client, "connection", next, got.version);
  // contract: missing: the connector's answer names no person; the
  // person is chosen here from the code alone (a lapsed token is the
  // client owner's to renew; anything else is the operator's).
  const key = syncKey("refresh", client, platform, was.updatedAt);
  const ref = [platform, "token-lapsed"];
  const mine = code === "token-lapsed" || code === "not-linked";
  const who = mine ? await syncOwner(p, client, owner) : null;
  if (who) await syncTellOwner(p, client, owner, ref, key);
  else await syncTellOperator(p, client, ref, key);
  await syncAudit(p, client, "link",
    [marketingKeyedId("connection", client, platform)], key);
}

async function one(
  p: MarketingSyncPorts, caps: MarketingSyncCaps, client: string,
  platform: string, today: string, o: MarketingSyncOptions,
  owner: string | undefined,
): Promise<MarketingRefreshOutcome> {
  const fresh = await p.store.get(client, "connection", platform);
  if (!fresh.ok || !due(fresh.record, today, o.refreshMarginDays)) {
    return "not-due";
  }
  const r = await p.connector.refresh(caps.link, client,
    platform as MarketingConnection["platform"]);
  if (r.ok) return "refreshed";
  if (TRANSIENT.includes(r.code)) return "retry-later";
  await lapse(p, client, platform, r.code, owner);
  return "lapsed";
}

/** Refreshes every connection of a client that is due, under a lease. */
export async function syncRefresh(
  p: MarketingSyncPorts, caps: MarketingSyncCaps, o: MarketingSyncOptions,
  i: { client: string; ownerUserId?: string | undefined },
): Promise<MarketingSyncAnswer<{ report: MarketingRefreshReport }>> {
  const today = await syncToday(p);
  if (!today) return marketingRefuse("no-clock", "the clock is down");
  const all = await p.store.list(i.client, "connection");
  if (!all.ok) return marketingRefuse("port-failed", "no connections");
  const owner = `sync-${randomUUID()}`;
  const lease = await p.store.acquireRunLease(caps.worker, i.client,
    { owner, ttlSeconds: o.leaseSeconds ?? 120 });
  if (!lease.ok) return marketingRefuse("busy", "another run holds it");
  try {
    const report: MarketingRefreshReport = [];
    for (const { record: c } of all.records) {
      report.push({ platform: c.platform, outcome: await one(p, caps,
        i.client, c.platform, today, o, i.ownerUserId) });
    }
    return marketingOk({ report });
  } finally {
    await p.store.releaseRunLease(caps.worker, i.client, { owner });
  }
}
