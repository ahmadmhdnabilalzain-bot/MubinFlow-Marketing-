// Nothing goes on or out while a talk about it has no final confirmation
// (owner, 25 December): each door held, then through once confirmed.
import { describe, expect, it, vi } from "vitest";
import { marketingTalkOpen } from "@payroll/engine/marketing";
import {
  marketingFollowUpTick, marketingMemoryChannel, marketingRaiseNoHost,
  marketingSendQueued, marketingSilenceSweep, marketingTalkShut,
} from "../../../src/marketing";
import { C, world } from "../zip-kit";
import { fx, rig, uid } from "./kit";
import { marketingTakeUp }
  from "../../../src/marketing/services/orchestrator-run";
import { peopleRig, storePlanDocs, storePost } from "./people-kit";
import { postAction, release, stored, workerHost, QUOTA }
  from "./worker-kit";

vi.mock("../../../../../org/prices.json", () =>
  import("../../../../engine/tests/marketing/frozen-prices.json"));

const AT = "2026-12-05T09:00:00Z";

/** An open talk: of the whole client, or of what `more` names. */
async function talk(store: any, client: string, more: object = {}) {
  const t = { ...marketingTalkOpen({ id: "talk-door", client, n: 1,
    channel: "consult", opener: "copywriter", to: "creative-director",
    askerTask: "a1", consultTask: "c1", question: "Which offer?" }, AT),
  ...more };
  const w = await store.create(client, "consult", t);
  expect(w.ok, JSON.stringify(w)).toBe(true);
}
async function confirm(store: any, client: string, more: object = {}) {
  const g = await store.get(client, "consult", "talk-door");
  const w = await store.replace(client, "consult",
    { ...g.record, state: "confirmed", answer: "Yes.", answeredAt: AT,
      ...more }, g.version);
  expect(w.ok, JSON.stringify(w)).toBe(true);
}
const doc = async (r: any, artifact: string) => (await
  r.host.ports.store.list(r.client, "document",
    (d: any) => d.envelope.artifact === artifact)).records[0].record;

describe("what a talk holds", () => {
  it("is its own piece or order, never another order's", async () => {
    const r = await rig();
    const s = r.host.ports.store;
    await talk(s, r.client, { order: "order-1" });
    expect(await marketingTalkShut(s, r.client, { orders: ["order-1"] }))
      .toContain("talk-door");
    expect(await marketingTalkShut(s, r.client, { orders: ["order-2"] }))
      .toBeNull();
    await confirm(s, r.client);
    expect(await marketingTalkShut(s, r.client, { orders: ["order-1"] }))
      .toBeNull();
  });
  it("still holds after a confirmed ruling that says no", async () => {
    const r = await rig();
    const s = r.host.ports.store;
    await talk(s, r.client);
    await confirm(s, r.client, { stands: false,
      stopped: AT });
    expect(await marketingTalkShut(s, r.client, {})).not.toBeNull();
  });
});

describe("the worker's publish", () => {
  it("is put back while the talk is open, then goes", async () => {
    const h = await workerHost();
    const a = await postAction(h, 1);
    await release(h, 901, [a]);
    await talk(h.s, h.client);
    const held = await h.worker.runClient({ client: h.client }) as any;
    expect(held.results).toMatchObject([{ outcome: "put-back",
      code: "talk-open" }]);
    expect(h.conn.actedCount()).toBe(0);
    expect((await stored(h, a.id)).state).toBe("stored");
    await confirm(h.s, h.client);
    const gone = await h.worker.runClient({ client: h.client }) as any;
    expect(gone.results).toMatchObject([{ outcome: "done" }]);
    expect(h.conn.actedCount()).toBe(1);
  });
});

describe("the silence yes", () => {
  it("is not counted while the post could not go", async () => {
    const r = await peopleRig();
    const s = r.host.ports.store;
    const caps: any = await s.list(r.client, "capability");
    for (const c of caps.records) await s.replace(r.client, "capability",
      { ...c.record, quota: QUOTA }, c.version);
    const a = await storePost(r, 1, { state: "held",
      shownAt: "2026-12-01T06:00:00Z" });
    await talk(s, r.client);
    const sweep = () => marketingSilenceSweep(r.ports as any, r.client,
      r.host.test.clock.peek(), undefined);
    r.host.test.clock.set("2026-12-07T09:00:00Z");
    expect(await sweep()).toEqual([]);
    await confirm(s, r.client);
    expect(await sweep()).toMatchObject([{ action: a.id }]);
  });
});

describe("the client's release of a document", () => {
  it("keeps the yes and releases nothing while the talk is open",
    async () => {
      const r = await peopleRig();
      await storePlanDocs(r, ["client-brief"]);
      await talk(r.host.ports.store, r.client,
        { ref: { artifact: "client-brief", version: 1 } });
      const i = { session: r.owner, client: r.client,
        artifact: "client-brief", version: 1 };
      await r.queue.approveDocument(i);
      const out: any = await r.queue.releaseDocument(i);
      expect(out).toMatchObject({ ok: true, status: "signed-off" });
      expect((await doc(r, "client-brief")).releaseAsked.signer.name)
        .toBe("Sam Owner");
    });
});

describe("a charge", () => {
  it("is not made while a talk of its order is open", async () => {
    const r = await rig();
    const card: any = await r.host.ports.payments.saveCard(r.client,
      { providerRef: "pm_demo_t1" });
    await talk(r.host.ports.store, r.client);
    const input = { session: r.owner, client: r.client, id: uid(1),
      period: "2026-12-01-31d", cardRef: card.cardRef,
      documents: [{ artifact: "budget-allocation", version: 1 }],
      standingReleases: [] };
    expect(await r.billing.approvePlan(input))
      .toMatchObject({ ok: false, code: "talk-open" });
    expect(r.host.test.payments.effects()).toBe(0);
    await confirm(r.host.ports.store, r.client);
    expect(await r.billing.approvePlan(input))
      .toMatchObject({ ok: true, charged: true });
    expect(r.host.test.payments.effects()).toBe(1);
  });
});

describe("a message to the client", () => {
  it("waits in the queue while a talk of its job is open", async () => {
    const w = await world(20);
    await w.store.transaction(C, (tx) =>
      marketingRaiseNoHost(tx, C, w.job, w.now()));
    w.jump(31 * 86_400_000);
    await marketingFollowUpTick(w.env, C);
    await talk(w.store, C, { jobNumber: w.job });
    const ch = marketingMemoryChannel();
    const mail = async () => "owner@rimal.example";
    await marketingSendQueued(w.env, C, ch, mail);
    expect(ch.sent).toEqual([]);
    await confirm(w.store, C);
    await marketingSendQueued(w.env, C, ch, mail);
    expect(ch.sent).toHaveLength(1);
  });
});

describe("a task that owes a confirmation", () => {
  it("does not end: it is queued again", async () => {
    const r = await rig();
    const s = r.host.ports.store;
    const task = fx("task", r.client, { id: uid(11), state: "running",
      period: "2026-12-01-31d" });
    const made = await s.create(r.client, "task", task);
    expect(made.ok, JSON.stringify(made)).toBe(true);
    await talk(s, r.client, { asker: task.agent, askerTask: uid(11),
      state: "answered", answer: "Yes.", answeredAt: AT });
    const run = { id: uid(12), client: r.client, task: uid(11),
      agent: task.agent, model: "test", state: "done", actualCost: 0,
      usage: { inputTokens: 1, outputTokens: 1, cachedTokens: 0 },
      startedAt: AT, endedAt: AT };
    await marketingTakeUp({ ...r.ports, runner: {
      collect: async () => ({ ok: true, run }) } } as never,
    { meter: {} } as never, r.client, "2026-12-01-31d");
    const now: any = await s.get(r.client, "task", uid(11));
    expect(now.record.state).toBe("queued");
  });
});
