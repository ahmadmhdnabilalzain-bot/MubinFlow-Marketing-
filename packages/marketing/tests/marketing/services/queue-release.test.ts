import { describe, expect, it } from "vitest";
import { marketingFlagId, marketingPayloadHash } from "@payroll/contract";
import { marketingQueue } from "../../../src/marketing";
import { action } from "../kit";
import { peopleRig, setSwitch, storePost } from "./people-kit";

const shown = (a: any) => ({ action: a.id, hash: a.payload.hash });
const own = (r: any, a: any, session = r.owner) =>
  ({ session, client: r.client, shown: [shown(a)] });

describe("the queue: what waits", () => {
  it("lists a post for the client owner, who can act", async () => {
    const r = await peopleRig();
    const a = await storePost(r, 1);
    const q = await r.queue.list({ session: r.owner });
    expect(q.ok && q.entries.map((e) => [e.kind, e.id, e.for, e.canAct]))
      .toEqual([["action", a.id, "client", true]]);
    const e = (q as any).entries[0];
    expect(e.prepared.payload.hash).toBe(a.payload.hash);
    expect(e.until).toBe(a.notAfter);
    expect(e.why.code).toBe("no-release");
  });
  it("shows a member the queue, with no right to act", async () => {
    const r = await peopleRig();
    await storePost(r, 1);
    const q: any = await r.queue.list({ session: r.member });
    expect(q.entries[0].canAct).toBe(false);
  });
  it("shows the operator every client, with no right to act for one",
    async () => {
      const r = await peopleRig();
      await storePost(r, 1);
      const q: any = await r.queue.list({ session: r.operator });
      expect(q.entries).toHaveLength(1);
      expect(q.entries[0].canAct).toBe(false);
    });
  it("refuses to read another client's queue", async () => {
    const r = await peopleRig();
    await storePost(r, 1);
    const q = await r.queue.list({ session: r.other, client: r.client });
    expect(q).toMatchObject({ ok: false, code: "not-this-client" });
  });
  it("lists nothing at level 2 where the calendar's record covers",
    async () => {
      const r = await peopleRig();
      await storePost(r, 1);
      await setSwitch(r, { review: "off" });
      const q: any = await r.queue.list({ session: r.owner });
      expect(q.entries.filter((e: any) => e.kind === "action")).toHaveLength(1);
    });
});

describe("a release of the exact action", () => {
  it("stores the id, the hash read now, the signer and the time",
    async () => {
      const r = await peopleRig();
      const a = await storePost(r, 1);
      const out: any = await r.queue.release(own(r, a));
      expect(out.ok).toBe(true);
      const l: any = await r.host.ports.store.list(r.client, "release");
      expect(l.records[0].record).toMatchObject({ client: r.client,
        personKind: "client", screen: "queue", by: { role: "client-owner" },
        actions: [{ action: a.id, payloadHash: a.payload.hash }] });
      const q: any = await r.queue.list({ session: r.owner });
      expect(q.entries).toEqual([]);
    });
  it("is refused when the action changed after it was shown", async () => {
    const r = await peopleRig();
    const a = await storePost(r, 1);
    const g: any = await r.host.ports.store.get(r.client, "action", a.id);
    await r.host.ports.store.replace(r.client, "action", { ...a,
      payload: { ...a.payload, hash: marketingPayloadHash("post", 2) } },
    g.version);
    expect(await r.queue.release(own(r, a)))
      .toMatchObject({ ok: false, code: "hash-changed" });
    expect(((await r.host.ports.store.list(r.client, "release")) as any)
      .records).toHaveLength(0);
  });
  it("does not outlive a change to its action", async () => {
    const r = await peopleRig();
    const a = await storePost(r, 1);
    await r.queue.release(own(r, a));
    const g: any = await r.host.ports.store.get(r.client, "action", a.id);
    await r.host.ports.store.replace(r.client, "action", { ...a,
      payload: { ...a.payload, hash: marketingPayloadHash("post", 9) } },
    g.version);
    const q: any = await r.queue.list({ session: r.owner });
    expect(q.entries).toHaveLength(1);
    expect(q.entries[0].id).toBe(a.id);
  });
  it("is refused to a member, where the owner is asked", async () => {
    const r = await peopleRig();
    const a = await storePost(r, 1);
    expect(await r.queue.release(own(r, a, r.member)))
      .toMatchObject({ ok: false, code: "wrong-role" });
  });
  it("is refused to the operator standing in for the client", async () => {
    const r = await peopleRig();
    const a = await storePost(r, 1);
    expect(await r.queue.release(own(r, a, r.operator)))
      .toMatchObject({ ok: false, code: "wrong-person" });
  });
  it("is refused for another client's session and action", async () => {
    const r = await peopleRig();
    const a = await storePost(r, 1);
    expect(await r.queue.release({ session: r.other, client: r.client,
      shown: [shown(a)] })).toMatchObject({ ok: false,
      code: "not-this-client" });
    expect(await r.queue.release({ session: r.other, client: "other-shop",
      shown: [shown(a)] })).toMatchObject({ ok: false, code: "not-found" });
  });
  it("is refused where no person is asked", async () => {
    const r = await peopleRig();
    const a = action(2, r.client);
    await r.host.ports.store.create(r.client, "action", a);
    expect(await r.queue.release(own(r, a)))
      .toMatchObject({ ok: false, code: "not-asked" });
  });
  it("takes the signer from the session, never the input", async () => {
    const r = await peopleRig();
    const a = await storePost(r, 1);
    const bad = await r.queue.release({ ...own(r, a),
      by: { role: "operator" } });
    expect(bad).toMatchObject({ ok: false, code: "bad-input" });
  });
  it("needs both persons when a flag names the operator too", async () => {
    const r = await peopleRig();
    const a = await storePost(r, 1);
    const never = "pause-another-roles-channel";
    const subject = { type: "action", id: a.id };
    await r.host.ports.store.create(r.client, "flag", { client: r.client,
      id: marketingFlagId(r.client, subject, never), subject, never,
      raisedAt: "2026-12-06T08:00:00Z", route: "rule",
      evidence: ["seen"] });
    expect((await r.queue.release(own(r, a)) as any).ok).toBe(true);
    const q: any = await r.queue.list({ session: r.operator });
    expect(q.entries.map((e: any) => [e.for, e.canAct]))
      .toEqual([["operator", true]]);
    expect((await r.queue.release(own(r, a, r.operator)) as any).ok)
      .toBe(true);
    expect(((await r.queue.list({ session: r.operator })) as any).entries)
      .toEqual([]);
  });
});

describe("withdrawing", () => {
  it("is done by the same kind of person, until carried out", async () => {
    const r = await peopleRig();
    const a = await storePost(r, 1);
    const out: any = await r.queue.release(own(r, a));
    const id = out.releases[0];
    const input = { client: r.client, release: id, action: a.id };
    expect(await r.queue.withdraw({ ...input, session: r.operator }))
      .toMatchObject({ ok: false, code: "wrong-person" });
    expect((await r.queue.withdraw({ ...input, session: r.owner }) as any).ok)
      .toBe(true);
    expect(await r.queue.withdraw({ ...input, session: r.owner }))
      .toMatchObject({ ok: false, code: "withdrawn" });
    expect(((await r.queue.list({ session: r.owner })) as any).entries)
      .toHaveLength(1);
  });
  it("is refused once the action is leased", async () => {
    const r = await peopleRig();
    const a = await storePost(r, 1);
    const out: any = await r.queue.release(own(r, a));
    const g: any = await r.host.ports.store.get(r.client, "action", a.id);
    await r.host.ports.store.replace(r.client, "action", { ...a,
      allowedBy: { by: "person", release: out.releases[0] },
      state: "leased", leaseUntil: "2026-12-06T09:30:00Z" }, g.version);
    expect(await r.queue.withdraw({ session: r.owner, client: r.client,
      release: out.releases[0], action: a.id }))
      .toMatchObject({ ok: false, code: "not-withdrawable" });
  });
  it("lets a new release follow a withdrawn one", async () => {
    const r = await peopleRig();
    const a = await storePost(r, 1);
    const one: any = await r.queue.release(own(r, a));
    await r.queue.withdraw({ session: r.owner, client: r.client,
      release: one.releases[0], action: a.id });
    const two: any = await r.queue.release(own(r, a));
    expect(two.ok && two.releases[0]).not.toBe(one.releases[0]);
  });
});

describe("a release made at the same instant", () => {
  it("makes one release and one audit entry for twenty calls", async () => {
    const r = await peopleRig();
    const a = await storePost(r, 1);
    const outs: any[] = await Promise.all(Array.from({ length: 20 },
      () => r.queue.release(own(r, a))));
    expect(outs.every((o) => o.ok)).toBe(true);
    expect(new Set(outs.flatMap((o) => o.releases)).size).toBe(1);
    expect(outs.filter((o) => !o.already)).toHaveLength(1);
    const l: any = await r.host.ports.store.list(r.client, "release");
    expect(l.records).toHaveLength(1);
    const t: any = await r.host.ports.audit.list(r.client);
    expect(t.entries.filter((e: any) => e.kind === "release")).toHaveLength(1);
  });
  it("makes one release for two services over one host", async () => {
    const r = await peopleRig();
    const second = marketingQueue(r.ports as any, r.settings);
    const a = await storePost(r, 1);
    const outs: any[] = await Promise.all(Array.from({ length: 20 },
      (_, i) => (i % 2 ? second : r.queue).release(own(r, a))));
    expect(outs.every((o) => o.ok)).toBe(true);
    const l: any = await r.host.ports.store.list(r.client, "release");
    expect(l.records).toHaveLength(1);
  });
});
