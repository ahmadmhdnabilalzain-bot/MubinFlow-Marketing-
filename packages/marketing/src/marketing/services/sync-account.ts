// What each platform says the account behind a link may do: its state
// (a payment method, a restriction) and its capabilities. A thing lost
// is stored and told once; a thing that cannot be read is taken as
// lost until it can.
import {
  MarketingAccountState, type MarketingCapability,
  type MarketingConnection,
} from "@payroll/contract";
import { syncKey, syncNow, syncTellOperator, syncTellOwner }
  from "./sync-common";
import type { MarketingSyncGate } from "./sync-quota";
import type { MarketingSyncPorts } from "./sync-types";

/** What an account refresh found, by platform. */
export type MarketingAccountReport = {
  platform: string; accountLost: boolean; capabilitiesLost: string[];
  unread: boolean; deferred: boolean }[];

type Quota = MarketingSyncGate;
const capKey = (c: MarketingCapability) => [c.platform,
  c.operation ?? "-", c.contentKind ?? "-", c.placement ?? "-"].join("/");
const TRANSIENT = ["rate-limited", "platform-error"];

async function account(
  p: MarketingSyncPorts, client: string, c: MarketingConnection,
  owner: string | undefined,
): Promise<{ lost: boolean; unread: boolean }> {
  const r = await p.connector.accountState(client, c.platform);
  const at = (await syncNow(p)) ?? "1970-01-01T00:00:00.000Z";
  if (!r.ok && TRANSIENT.includes(r.code)) return { lost: false, unread: true };
  const state = r.ok ? r.state : { client, platform: c.platform,
    paymentMethodPresent: false, restricted: true, checkedAt: at };
  const parsed = MarketingAccountState.safeParse(state);
  if (!parsed.success) return { lost: false, unread: true };
  const old = await p.store.get(client, "account-state", c.platform);
  const bad = parsed.data.restricted || !parsed.data.paymentMethodPresent;
  const was = old.ok && (old.record.restricted
    || !old.record.paymentMethodPresent);
  const newLoss = bad && !was;
  if (old.ok) {
    await p.store.replace(client, "account-state", parsed.data,
      old.version);
  } else await p.store.create(client, "account-state", parsed.data);
  if (newLoss) {
    const key = syncKey("account", client, c.platform,
      String(old.ok ? old.version : 0));
    const ref = [c.platform, "account-limited"];
    await syncTellOperator(p, client, ref, key);
    await syncTellOwner(p, client, owner, ref, `${key}-client`);
  }
  return { lost: newLoss, unread: !r.ok };
}

async function capabilities(
  p: MarketingSyncPorts, client: string, c: MarketingConnection,
  owner: string | undefined,
): Promise<string[]> {
  const fresh = await p.connector.capabilities(client, c.platform);
  if (!fresh.ok) return [];
  const have = await p.store.list(client, "capability",
    (x) => x.platform === c.platform);
  if (!have.ok) return [];
  const now = new Map(fresh.capabilities.map((x) => [capKey(x), x]));
  const lost: string[] = [];
  for (const { record: old, version } of have.records) {
    const k = capKey(old);
    const next = now.get(k);
    if (!old.offered || next?.offered) continue;
    lost.push(k);
    await p.store.replace(client, "capability",
      { ...(next ?? old), offered: false }, version);
    const key = syncKey("capability", client, k, String(version));
    const ref = [c.platform, old.operation ?? "content", "capability-lost"];
    await syncTellOperator(p, client, ref, key);
    await syncTellOwner(p, client, owner, ref, `${key}-client`);
  }
  return lost;
}

/** Refreshes account state and capabilities of every linked platform. */
export async function syncAccount(
  p: MarketingSyncPorts, quota: Quota, client: string,
  owner: string | undefined,
): Promise<MarketingAccountReport | null> {
  const all = await p.store.list(client, "connection");
  if (!all.ok) return null;
  const out: MarketingAccountReport = [];
  for (const { record: c } of all.records) {
    if (c.state !== "linked") continue;
    const room = await quota(client, c.platform, 2).catch(() => false);
    if (!room) {
      out.push({ platform: c.platform, accountLost: false,
        capabilitiesLost: [], unread: false, deferred: true });
      continue;
    }
    const a = await account(p, client, c, owner);
    out.push({ platform: c.platform, accountLost: a.lost, unread: a.unread,
      capabilitiesLost: await capabilities(p, client, c, owner),
      deferred: false });
  }
  return out;
}
