// What the Sync tests share: a seeded host, a Sync over it with the
// writing methods of the connector watched, campaigns and spend.
import { MarketingOperatorSettings } from "@payroll/contract";
import {
  marketingFixture, marketingMemoryHost, marketingSeedClient,
  marketingSync, MARKETING_WRITING_METHODS, type MarketingMemoryHost,
  type MarketingSyncOptions,
} from "../../../src/marketing";
import { fx, uid } from "../kit";

export { fx, uid };

export const OPTIONS = { refreshMarginDays: 7, spendTolerance: "0.00",
  clientLeftDays: 14 };
export const STORED = MarketingOperatorSettings.parse(
  marketingFixture("operator-settings"));

/** Wraps the connector so that any writing method called is counted. */
export function watched(host: MarketingMemoryHost) {
  const writes: string[] = [];
  const reads: string[] = [];
  const real = host.ports.connector as any;
  const connector = new Proxy(real, { get(t, name: string) {
    const f = t[name];
    if (typeof f !== "function") return f;
    return (...a: unknown[]) => {
      (MARKETING_WRITING_METHODS as readonly string[]).includes(name)
        ? writes.push(name) : reads.push(name);
      return f(...a);
    };
  } });
  return { connector, writes, reads };
}

/** A seeded host and a Sync over it. */
export async function syncRig(more: Partial<MarketingSyncOptions> = {},
  seed: { totalEnforced?: boolean; client?: string } = {}) {
  const host = marketingMemoryHost();
  const { client } = await marketingSeedClient(host,
    { totalEnforced: false, ...seed });
  const w = watched(host);
  const w_ = host.capabilities.worker;
  const store = host.ports.store;
  const lease = {
    acquire: (c: string, i: any) => store.acquireRunLease(w_, c, i),
    renew: (c: string, i: any) => store.renewRunLease(w_, c, i),
    release: (c: string, i: any) => store.releaseRunLease(w_, c, i) };
  const options: MarketingSyncOptions = { ...OPTIONS,
    settings: async () => STORED, lease, ...more };
  const ports = { ...host.ports, connector: w.connector };
  const caps = { link: host.capabilities.link };
  const make = (o = options) => marketingSync(ports, caps, o);
  const sync = make();
  const owner = { userId: "u-owner-1", role: "client-owner" as const };
  const ctl = (client_ = client) => ({ owner,
    items: async (to: any) => ((await host.ports.notify.list(client_, to))
      .ok ? (await host.ports.notify.list(client_, to) as any).items : []),
    actions: async () => (await host.ports.store.list(client_, "action") as
      any).records.map((r: any) => r.record),
    entries: async () => (await host.ports.store.list(client_,
      "spend-entry") as any).records.map((r: any) => r.record) });
  return { host, client, sync, make, options, ports, caps, w, ...ctl(),
    ctl };
}
export type SyncRig = Awaited<ReturnType<typeof syncRig>>;

export const OPERATOR = { kind: "operator" } as const;
export const OWNER = { kind: "user", userId: "u-owner-1",
  role: "client-owner" } as const;

/** A campaign the product made: created on the platform, kept in the
 * Store as active with the stated total. */
export async function addCampaign(r: SyncRig, total: string, n = 1,
  state: "active" | "paused" = "active", client = r.client) {
  const spec = fx("campaign-spec", client, { id: uid(n) });
  spec.common.total = total;
  const made = await r.host.ports.connector.createCampaign(
    r.host.capabilities.worker, client,
    { idempotencyKey: `idem-key-${client}-${n}`, spec }) as any;
  const rec = { ...made.campaign, state };
  const w = await r.host.ports.store.create(client, "platform-campaign",
    rec);
  if (!w.ok) throw new Error(w.message);
  return rec as { id: string; platform: string; total: string };
}

/** Spend on the platform, as the platform will report it. */
export const spend = (r: SyncRig, id: string, amount: number) =>
  r.host.test.connector.spend(id, amount);

/** States a quota on every capability record of a platform. */
export async function setQuota(r: SyncRig, platform: string, amount: number,
  per: "minute" | "hour" | "day" | "month" = "hour",
  heldBy: "application" | "account" = "application") {
  const all = await r.host.ports.store.list(r.client, "capability",
    (c) => c.platform === platform) as any;
  for (const { record, version } of all.records) {
    await r.host.ports.store.replace(r.client, "capability",
      { ...record, quota: { amount, per, heldBy } }, version);
  }
}

/** A carried-out action of the worker on a platform, as of now. */
export async function addDone(r: SyncRig, n: number, platform: string) {
  const a = fx("action", r.client, { id: uid(n), platform, state: "done",
    attempts: 1, idempotencyKey: `act-done-${n}000`, carriesArabic: false,
    classId: "publish-post-in-released-calendar",
    allowedBy: { by: "person", release: uid(n + 900) },
    answerData: { at: r.host.test.clock.peek() },
    payload: { type: "post", ref: uid(n + 500), hash: "a".repeat(64) } });
  const w = await r.host.ports.store.create(r.client, "action", a);
  if (!w.ok) throw new Error(w.message);
}
