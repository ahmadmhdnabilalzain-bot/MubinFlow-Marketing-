// The proof of M2b. M2a's walk is not merged yet, so the client it
// leaves waiting is built straight through the Store: the plan screen's
// documents signed off, no plan, level 0. The three posts are stored
// with the contract's action shape, as M2a will store them.
import { describe, expect, it } from "vitest";
import {
  marketingDue, marketingMayCarryOutBatch, marketingPlanInForce,
} from "@payroll/engine/marketing";
import {
  marketingGatherFacts,
} from "../../../src/marketing/services/queue-facts";
import {
  PLAN_DOCS, peopleRig, plannedRig, setSwitch, storePlanDocs, storePost,
} from "./people-kit";
import { uid } from "./kit";

const stated = () => ({ "released-content-calendar": {
  platforms: "instagram", slots: "slot-1, slot-2, slot-3" } });
const list = async (r: any, c: string) =>
  ((await r.host.ports.store.list(r.client, c)) as any).records
    .map((x: any) => x.record);

async function carry(r: any, ids: string[]) {
  const acts = (await list(r, "action"))
    .filter((a: any) => ids.includes(a.id));
  const g: any = await marketingGatherFacts(r.host.ports.store,
    r.host.ports.clock, r.client, acts);
  const rels = await list(r, "release");
  return marketingMayCarryOutBatch({ usage: g.facts.usage,
    items: acts.map((a: any) => ({ action: a, releases: rels,
      flags: g.facts.items.get(a.id).flags,
      facts: g.facts.items.get(a.id).facts })) });
}
const due = async (r: any, ids: string[]) => marketingDue({
  now: "2026-12-08T07:00:00Z", today: "2026-12-08",
  actions: (await list(r, "action")).filter((a: any) => ids.includes(a.id)),
  connections: [{ client: r.client, platform: "instagram",
    state: "linked" }],
  daily: [{ client: r.client, platform: "instagram", limit: 10,
    doneToday: 0 }],
  shared: [{ platform: "instagram", remaining: 100 }], lastServed: [],
  records: (await list(r, "standing-release")).map((x: any) =>
    ({ id: x.id, client: x.client, ...x.limits })),
  usage: await list(r, "standing-usage") });

describe("M2b proof: from a waiting client to posts that are due", () => {
  it("the owner approves, the plan is in force, the queue is empty of "
    + "plan items", async () => {
    const r = await peopleRig({}, stated);
    await setSwitch(r, { planApproved: false });
    await storePlanDocs(r);
    const before: any = await r.queue.list({ session: r.owner });
    expect(before.entries.filter((e: any) => e.kind === "document").length)
      .toBeGreaterThan(0);
    const a: any = await r.plan.approve({ session: r.owner,
      client: r.client, id: uid(1), period: "2026-12-01-31d",
      cardRef: await r.card(), documents: PLAN_DOCS.map((artifact) =>
        ({ artifact, version: 1 })) });
    expect(a).toMatchObject({ ok: true, charged: true });
    const f: any = await r.billing.planInForce({ client: r.client,
      period: "2026-12-01-31d" });
    expect(marketingPlanInForce({ approved: true, nothingToCharge: false,
      chargeState: (await list(r, "charge"))[0].state })).toBe(true);
    expect(f.inForce).toBe(true);
    expect(await r.plan.settle({ client: r.client, period: "2026-12-01-31d" }))
      .toMatchObject({ ok: true });
    const docs = await list(r, "document");
    // the plan's own documents: what they cite is on file beside them
    const plan = docs.filter((d: any) => d.envelope.version === 1
      && (PLAN_DOCS as readonly string[]).includes(d.envelope.artifact));
    expect(plan.map((d: any) => d.envelope.status))
      .toEqual(PLAN_DOCS.map(() => "released"));
    const recs = await list(r, "standing-release");
    expect(recs.length).toBeGreaterThan(0);
    expect(await list(r, "standing-usage")).toHaveLength(recs.length);
    const after: any = await r.queue.list({ session: r.owner });
    expect(after.entries.filter((e: any) => e.kind === "document"))
      .toEqual([]);
  });

  it("review on: three posts are released as a batch and become due",
    async () => {
      const r = await plannedRig({}, stated);
      const posts = [];
      for (const n of [1, 2, 3]) posts.push(await storePost(r, n));
      const ids = posts.map((p) => p.id);
      const waiting: any = await carry(r, ids);
      expect(waiting.results.every((x: any) => !x.answer.ok)).toBe(true);
      const open: any = await r.queue.openBatch({ session: r.owner,
        client: r.client, from: "2026-12-06", to: "2026-12-08" });
      const out: any = await r.queue.releaseBatch({ session: r.owner,
        client: r.client, batch: open.batch.id, shown: posts.map((p) =>
          ({ action: p.id, hash: p.payload.hash })) });
      expect(out.releases).toHaveLength(3);
      const done: any = await carry(r, ids);
      expect(done.results.map((x: any) => x.answer))
        .toEqual(ids.map(() => expect.objectContaining({ ok: true,
          via: "release" })));
      const d: any = await due(r, ids);
      expect(d.now.slice().sort()).toEqual(ids.slice().sort());
    });

  it("review off: the calendar's record covers the same three, with no "
    + "release", async () => {
    const r = await plannedRig({}, stated);
    await r.switches.setReview({ session: r.owner, client: r.client,
      review: "off" });
    const posts = [];
    for (const n of [1, 2, 3]) posts.push(await storePost(r, n));
    const ids = posts.map((p) => p.id);
    const q: any = await r.queue.list({ session: r.owner });
    expect(q.entries.filter((e: any) => e.kind === "action")).toEqual([]);
    const done: any = await carry(r, ids);
    expect(done.results.map((x: any) => x.answer)).toEqual(ids.map(
      () => ({ ok: true, via: "decision", basis: "standing" })));
    expect(await list(r, "release")).toEqual([]);
    const d: any = await due(r, ids);
    expect(d.now.slice().sort()).toEqual(ids.slice().sort());
  });
});
