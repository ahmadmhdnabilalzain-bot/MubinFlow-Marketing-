import {
  MARKETING_STANDING_RELEASES, marketingStatedWords,
} from "@payroll/contract";
import {
  marketingWorker, type MarketingMemoryHost,
} from "../../../src/marketing";
import { marketingPayloadHash } from "@payroll/contract";
import { fx, seededHost, uid } from "../kit";
import { paidOrder } from "./paid-kit";

/** The demo connector's hooks, wherever the host keeps them. */
export const hooks = (host: MarketingMemoryHost) =>
  host.test.connector;

export const DUE = "2026-12-06T08:00:00Z";
export const QUOTA = { amount: 100, per: "day", heldBy: "account" };

/** A seeded host with the worker built, and a day quota on every
 * capability (a platform with no stated limit is held). */
export async function workerHost(options: { retry?: number[];
  adsYes?: false } = {}) {
  const { host, client } = await seededHost();
  const s = host.ports.store;
  const caps = await s.list(client, "capability");
  if (!caps.ok) throw new Error("no capabilities");
  for (const c of caps.records) {
    await s.replace(client, "capability", { ...c.record, quota: QUOTA },
      c.version);
  }
  if (options.adsYes !== false) {
    // a paid ads order with the client's own yes, far above any test
    await paidOrder({ client, host } as never,
      { service: "paid-social", id: "ads-order", adAed: 100_000 });
  }
  const worker = marketingWorker(host.ports, host.capabilities.worker,
    options.retry ? { retryMinutes: options.retry } : {});
  return { host, client, worker, s, conn: hooks(host) };
}
export type WorkerHost = Awaited<ReturnType<typeof workerHost>>;

/** A post of the fixture, stored. */
export async function storePost(h: WorkerHost, n: number, more = {}) {
  const post = fx("post", h.client, { id: uid(n), ...more });
  const r = await h.s.create(h.client, "post", post);
  if (!r.ok) throw new Error(r.message);
  return post;
}

/** A stored action that publishes a post, released by a person. */
export async function postAction(h: WorkerHost, n: number, more = {},
  postMore = {}) {
  const post = await storePost(h, n + 100, postMore);
  const body = (({ state: _s, platformPostId: _p, ...r }) => r)(post);
  const a = fx("action", h.client, {
    id: uid(n), idempotencyKey: `key-post-${n}`,
    classId: "publish-post-outside-calendar",
    agent: "social-media-manager", platform: post.platform,
    item: { type: "calendar-slot", id: "slot-1" }, carriesArabic: false,
    payload: { type: "post", ref: post.id,
      hash: marketingPayloadHash("post", body) },
    allowedBy: { by: "person", release: uid(900 + n) }, dueAt: DUE,
    ...more });
  const r = await h.s.create(h.client, "action", a);
  if (!r.ok) throw new Error(r.message);
  return a;
}

/** A person's release naming the actions as stored. */
export async function release(h: WorkerHost, n: number, actions: any[],
  more = {}) {
  const rec = fx("release", h.client, { id: uid(n), screen: "queue",
    actions: actions.map((a) => ({ action: a.id,
      payloadHash: a.payload.hash })), at: "2026-12-06T08:30:00Z", ...more });
  const r = await h.s.create(h.client, "release", rec);
  if (!r.ok) throw new Error(r.message);
  return rec;
}

/** A post published through the platform, stored as public. */
export async function publicPost(h: WorkerHost, n: number) {
  const post = await storePost(h, n, { state: "ready" });
  const conn = h.host.ports.connector;
  const r = await conn.publish(h.host.capabilities.worker, h.client,
    { idempotencyKey: `key-seed-${n}`, post }) as any;
  const pub = { ...post, state: "public", platformPostId: r.platformPostId };
  const g = await h.s.get(h.client, "post", post.id) as any;
  await h.s.replace(h.client, "post", pub, g.version);
  return pub;
}

/** A paid boost of a public post, released by a person. */
export async function boostAction(h: WorkerHost, n: number,
  post: any, amount = "10.00", more = {}) {
  const body = { post: post.id, platformPostId: post.platformPostId,
    amount };
  const a = fx("action", h.client, {
    id: uid(n), idempotencyKey: `key-boost-${n}`,
    classId: "send-boost-brief", agent: "social-media-manager",
    platform: "meta-ads", carriesArabic: false, amount,
    payload: { type: "boost", ref: post.id,
      hash: marketingPayloadHash("boost", body) },
    allowedBy: { by: "person", release: uid(900) }, dueAt: DUE, ...more });
  const r = await h.s.create(h.client, "action", a);
  if (!r.ok) throw new Error(r.message);
  return a;
}

/** Sets the boosting budget of the period. */
export async function setBudget(h: WorkerHost, amount: string) {
  const g = await h.s.get(h.client, "period-budget", "2026-12-01-31d") as any;
  await h.s.replace(h.client, "period-budget", { ...g.record,
    budgets: { ...g.record.budgets, boostingAndOthers: amount } },
  g.version);
}

/** The stored action now. */
export async function stored(h: WorkerHost, id: string) {
  const g = await h.s.get(h.client, "action", id) as any;
  return g.record;
}

/** A standing record of a kind, stated for the platform and item. */
export function standing(kind: string, client: string, over = {}) {
  const k = MARKETING_STANDING_RELEASES.find((x) => x.id === kind)!;
  const says: Record<string, string> = { platforms: "instagram, meta-ads",
    channels: "instagram", slots: "slot-1", campaigns: uid(77) };
  const states = Object.fromEntries(marketingStatedWords(k.id).map((w) =>
    [w, says[w] ?? "slot-1"]));
  return { id: "rec-1", kind: k.id, client, owner: k.owner,
    ...(k.basedOn ? { basedOn: { artifact: k.basedOn, version: 1 } } : {}),
    states, level: 2, start: "2026-12-01", end: "2027-06-01",
    status: "active", releasedOn: "2026-11-30",
    releasedBy: { name: "Layla", role: "Owner" },
    limits: { perActionCap: "100.00", budgetCap: "1000.00" }, ...over };
}

/** A client at level 2 with a released content calendar, its limits and,
 * unless `used` is false, an empty usage row. */
export async function calendarRelease(h: WorkerHost, limits: object,
  used = true) {
  await levelTwo(h);
  await h.s.create(h.client, "standing-release",
    standing("released-content-calendar", h.client, { limits }));
  if (used) {
    await h.s.create(h.client, "standing-usage", { record: "rec-1",
      client: h.client, period: "2026-12-01-31d", amountSpent: "0.00",
      actionsPerDay: [] });
  }
}

/** A post that goes out under the calendar release, with no person. */
export const calendarPost = (h: WorkerHost, n: number) => postAction(h, n, {
  classId: "publish-post-made-after-calendar-release",
  allowedBy: { by: "standing", record: "rec-1" } });

/** Puts the client at level 2: review off, plan approved. */
export async function levelTwo(h: WorkerHost) {
  const g = await h.s.get(h.client, "switch", h.client) as any;
  await h.s.replace(h.client, "switch", { ...g.record, review: "off",
    level: 2 }, g.version);
}

/** A campaign made through the worker by a released create action. */
export async function madeCampaign(h: WorkerHost, n = 30, total = "400.00") {
  const spec = fx("campaign-spec", h.client, { id: uid(n) });
  spec.common.total = total;
  await h.s.create(h.client, "campaign-spec", spec);
  const make = fx("action", h.client, { id: uid(n + 1),
    idempotencyKey: `key-make-${n}`, classId: "auto-create-ads-or-targeting",
    agent: "ppc-specialist", platform: "meta-ads", carriesArabic: false,
    amount: total, payload: { type: "campaign", ref: spec.id,
      hash: marketingPayloadHash("campaign", spec) },
    allowedBy: { by: "person", release: uid(900) }, dueAt: DUE });
  await h.s.create(h.client, "action", make);
  await release(h, 880 + n, [make]);
  await h.worker.runClient({ client: h.client });
  const camps = await h.s.list(h.client, "platform-campaign") as any;
  return { spec, make, campaign: camps.records.at(-1).record };
}

/** A stored activation of a campaign, released by a person. */
export async function activation(h: WorkerHost, campaign: any, n: number,
  more = {}) {
  const body = (({ state: _s, totalEnforced: _e, ...r }) => r)(campaign);
  const a = fx("action", h.client, { id: uid(n),
    idempotencyKey: `key-go-${n}`, classId: "launch-or-unpause-campaign",
    agent: "ppc-specialist", platform: "meta-ads", carriesArabic: false,
    amount: campaign.total, item: { type: "campaign", id: campaign.id },
    payload: { type: "activate", ref: campaign.id,
      hash: marketingPayloadHash("activate", body) },
    allowedBy: { by: "person", release: uid(900) }, dueAt: DUE, ...more });
  await h.s.create(h.client, "action", a);
  await release(h, 800 + n, [a]);
  return a;
}
