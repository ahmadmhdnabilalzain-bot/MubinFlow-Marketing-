import { describe, expect, it } from "vitest";
import { marketingQueue } from "../../../src/marketing";
import { marketingPayloadHash } from "@payroll/contract";
import { action, fx, uid } from "../kit";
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
  it("shows a blocked task to the operator, with the reason", async () => {
    const r = await peopleRig();
    const task = { id: uid(70), client: r.client, agent: "copywriter",
      artifact: "copy-deliverable", step: "write", version: 1,
      todo: "Write the post", builtFrom: [], period: "2026-12-01-31d",
      state: "blocked", blockedReason: "no-progress",
      blockedAt: "2026-12-06T09:30:00Z", createdAt: "2026-12-06T09:00:00Z" };
    const made = await r.host.ports.store.create(r.client, "task", task);
    expect(made.ok).toBe(true);
    const op: any = await r.queue.list({ session: r.operator });
    expect(op.entries.map((e: any) => [e.kind, e.id, e.for, e.canAct,
      e.why.code])).toEqual([["blocked-task", task.id, "operator", true,
      "no-progress"]]);
    expect(op.entries[0].why.message).toContain("no-progress");
    const mine: any = await r.queue.list({ session: r.owner });
    expect(mine.entries[0].canAct).toBe(false);
  });
  it("lists only what awaits a person, is held or is flagged", async () => {
    const r = await peopleRig();
    const a = await storePost(r, 1, { allowedBy: { by: "standing",
      record: "demo-bakery-2026-12-released-content-calendar" } });
    const q: any = await r.queue.list({ session: r.owner });
    expect(q.entries).toEqual([]);
    const g: any = await r.host.ports.store.get(r.client, "action", a.id);
    await r.host.ports.store.replace(r.client, "action",
      { ...a, state: "held" }, g.version);
    expect(((await r.queue.list({ session: r.owner })) as any).entries)
      .toHaveLength(1);
  });
});

describe("a payload kept in the payload collection", () => {
  async function reply(r: any, n: number, keep = true, hash?: string) {
    const body = { type: "reply", conversation: uid(80 + n),
      words: "Thank you for asking.", replyClass: "opening-hours" };
    const h = marketingPayloadHash("reply", body);
    const ref = { type: "reply", ref: uid(90 + n), hash: hash ?? h };
    if (keep) {
      const w = await r.host.ports.store.create(r.client, "payload",
        { client: r.client, ref: { ...ref, hash: h }, body });
      if (!w.ok) throw new Error(w.message);
    }
    const a = action(n, r.client, { classId: "send-reply-in-listed-classes",
      agent: "social-media-manager", payload: ref, platform: "instagram",
      item: { type: "reply-class", id: "opening-hours" },
      carriesArabic: false, allowedBy: { by: "awaiting", person: "client" } });
    const w = await r.host.ports.store.create(r.client, "action", a);
    if (!w.ok) throw new Error(w.message);
    return { a, body, h };
  }
  const setReplies = async (r: any) => {
    const s: any = await r.host.ports.store.get(r.client, "settings",
      r.client);
    await r.host.ports.store.replace(r.client, "settings",
      { ...s.record, replies: "agents" }, s.version);
  };
  it("shows the stored body and releases against its hash", async () => {
    const r = await peopleRig();
    await setReplies(r);
    const { a, body, h } = await reply(r, 5);
    const q: any = await r.queue.list({ session: r.owner });
    expect(q.entries[0].prepared.payloadRecord).toEqual(body);
    const out: any = await r.queue.release({ session: r.owner,
      client: r.client, shown: [{ action: a.id, hash: h }] });
    expect(out.ok).toBe(true);
    const l: any = await r.host.ports.store.list(r.client, "release");
    expect(l.records[0].record.actions[0].payloadHash).toBe(h);
    const kept: any = await r.host.ports.store.get(r.client, "action", a.id);
    expect(kept.record.allowedBy).toEqual({ by: "person",
      release: l.records[0].record.id });
  });
  it("is not judged when the body is not stored", async () => {
    const r = await peopleRig();
    await setReplies(r);
    const { a, h } = await reply(r, 6, false);
    expect(await r.queue.release({ session: r.owner, client: r.client,
      shown: [{ action: a.id, hash: h }] }))
      .toMatchObject({ ok: false, code: "facts-missing" });
  });
  it("is refused when the action and the stored body disagree",
    async () => {
      const r = await peopleRig();
      await setReplies(r);
      const { a } = await reply(r, 7, true, marketingPayloadHash("reply",
        { other: 1 }));
      expect(await r.queue.release({ session: r.owner, client: r.client,
        shown: [{ action: a.id, hash: a.payload.hash }] }))
        .toMatchObject({ ok: false, code: "hash-changed" });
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
      client: r.client, id: uid(n), period: "2026-12-01-31d",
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
