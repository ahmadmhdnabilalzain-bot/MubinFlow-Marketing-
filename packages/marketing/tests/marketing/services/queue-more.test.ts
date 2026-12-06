import { describe, expect, it } from "vitest";
import { marketingQueue } from "../../../src/marketing";
import { fx, uid } from "../kit";
import { peopleRig, plannedRig, storePost } from "./people-kit";

const shown = (a: any) => ({ action: a.id, hash: a.payload.hash });

describe("the queue shows what was prepared", () => {
  it("shows the stored post the action names, as data", async () => {
    const r = await peopleRig();
    const a = await storePost(r, 1);
    const post = fx("post", r.client, { id: a.payload.ref,
      words: "Our new date latte is here." });
    expect((await r.host.ports.store.create(r.client, "post", post)).ok)
      .toBe(true);
    const q: any = await r.queue.list({ session: r.owner });
    expect(q.entries[0].prepared.payloadRecord.words)
      .toBe("Our new date latte is here.");
    expect(q.entries[0].prepared.item).toEqual(a.item);
  });
  it("shows a task an agent could not finish to the operator", async () => {
    const r = await peopleRig();
    const task = { id: uid(70), client: r.client, agent: "copywriter",
      artifact: "copy-deliverable", todo: "Write the post", builtFrom: [],
      period: "2026-12", state: "waiting-for-person",
      createdAt: "2026-12-06T09:00:00Z" };
    await r.host.ports.store.create(r.client, "task", task);
    const op: any = await r.queue.list({ session: r.operator });
    expect(op.entries.map((e: any) => [e.kind, e.id, e.for, e.canAct]))
      .toEqual([["blocked-task", task.id, "operator", true]]);
    const mine: any = await r.queue.list({ session: r.owner });
    expect(mine.entries[0].canAct).toBe(false);
  });
});

describe("failing closed", () => {
  it("refuses to release when the switch cannot be read", async () => {
    const r = await peopleRig();
    const a = await storePost(r, 1);
    const g: any = await r.host.ports.store.get(r.client, "switch",
      r.client);
    await r.host.ports.store.remove(r.client, "switch", r.client,
      g.version);
    expect(await r.queue.release({ session: r.owner, client: r.client,
      shown: [shown(a)] })).toMatchObject({ ok: false,
      code: "facts-missing" });
    expect(((await r.host.ports.store.list(r.client, "release")) as any)
      .records).toHaveLength(0);
  });
  it("answers audit-failed when the trail is down, and finishes on a "
    + "retry without a second release", async () => {
    const r = await peopleRig();
    const a = await storePost(r, 1);
    let down = true;
    const real = r.ports.audit as any;
    const audit = { ...real, append: (...x: any[]) => (down
      ? Promise.resolve({ ok: false, code: "invalid-entry", message: "x" })
      : real.append(...x)) };
    const q = marketingQueue({ ...r.ports, audit } as any, r.settings);
    const input = { session: r.owner, client: r.client, shown: [shown(a)] };
    expect(await q.release(input))
      .toMatchObject({ ok: false, code: "audit-failed" });
    down = false;
    expect(await q.release(input)).toMatchObject({ ok: true,
      already: true });
    expect(((await r.host.ports.store.list(r.client, "release")) as any)
      .records).toHaveLength(1);
    const t: any = await real.list(r.client);
    expect(t.entries.filter((e: any) => e.kind === "release"))
      .toHaveLength(1);
  });
  it("takes the signed-in person from the session, not the input",
    async () => {
      const r = await peopleRig();
      const a = await storePost(r, 1);
      const out = await r.queue.release({ session: "no-such-session",
        client: r.client, shown: [shown(a)] });
      expect(out).toMatchObject({ ok: false, code: "not-signed-in" });
    });
});

describe("two approvals in one period", () => {
  it("are refused, and the card is charged once", async () => {
    const r = await peopleRig();
    const { setSwitch, storePlanDocs, PLAN_DOCS } = await import(
      "./people-kit");
    await setSwitch(r, { planApproved: false });
    await storePlanDocs(r);
    const go = async (n: number) => r.plan.approve({ session: r.owner,
      client: r.client, id: uid(n), period: "2026-12",
      cardRef: await r.card(), documents: PLAN_DOCS.map((artifact) =>
        ({ artifact, version: 1 })) });
    expect((await go(1) as any).ok).toBe(true);
    expect(await go(1)).toMatchObject({ ok: true, already: true });
    expect(await go(2)).toMatchObject({ ok: false });
    expect(r.host.test.payments.effects()).toBe(1);
    const p: any = await r.host.ports.store.list(r.client, "plan-approval");
    expect(p.records).toHaveLength(1);
  });
  it("leave a plan in force that a switch change does not undo",
    async () => {
      const r = await plannedRig();
      await r.switches.setReview({ session: r.owner, client: r.client,
        review: "off" });
      const sw: any = await r.host.ports.store.get(r.client, "switch",
        r.client);
      expect(sw.record.planApproved).toBe(true);
    });
});
