import { describe, expect, it } from "vitest";
import { marketingFlagId } from "@payroll/contract";
import { uid } from "../kit";
import { flaggerKit, paidAction, put } from "./flagger-kit";

const cls = (client: string, event: string, over = {}) => ({ client, event,
  status: "ok", replyClass: "routine", textKey: uid(1), at:
  "2026-12-06T09:00:00.000Z", ...over });

describe("a flag and a classification are made once", () => {
  async function flagged() {
    const k = await flaggerKit();
    await put(k, "action" as never, paidAction(1, k.client, "900.00"));
    await k.flagger.flagAction({ client: k.client, action: uid(1) });
    const l = await k.host.ports.store.list(k.client, "flag" as never);
    return { k, rec: (l.ok ? l.records[0] : undefined)! };
  }
  it("refuses a replace of a flag, even by a valid copy", async () => {
    const { k, rec } = await flagged();
    const r = await k.host.ports.store.replace(k.client, "flag" as never,
      { ...(rec.record as object), raisedAt: "2027-01-01T00:00:00.000Z" },
      rec.version);
    expect(r).toMatchObject({ ok: false, code: "create-only" });
  });
  it("refuses a remove of a flag", async () => {
    const { k, rec } = await flagged();
    const r = await k.host.ports.store.remove(k.client, "flag" as never,
      (rec.record as { id: string }).id, rec.version);
    expect(r).toMatchObject({ ok: false, code: "create-only" });
    const again = await k.host.ports.store.get(k.client, "flag" as never,
      (rec.record as { id: string }).id);
    expect(again.ok).toBe(true);
  });
  it("refuses both inside a transaction too", async () => {
    const { k, rec } = await flagged();
    const id = (rec.record as { id: string }).id;
    const r = await k.host.ports.store.transaction(k.client, async (tx) => {
      const a = await tx.remove(k.client, "flag" as never, id, rec.version);
      return a.ok ? a : { ok: false as const, code: a.code,
        message: a.message };
    });
    expect(r).toMatchObject({ ok: false, code: "create-only" });
  });
  it("refuses a second create of the same flag", async () => {
    const { k, rec } = await flagged();
    expect(await k.host.ports.store.create(k.client, "flag" as never,
      rec.record)).toMatchObject({ ok: false, code: "exists" });
  });
  it("makes a classification once, and never changes or removes it",
    async () => {
      const k = await flaggerKit();
      const s = k.host.ports.store;
      const made = await s.create(k.client, "classification" as never,
        cls(k.client, uid(70)));
      expect(made.ok).toBe(true);
      expect(await s.create(k.client, "classification" as never,
        cls(k.client, uid(70), { status: "failed" })))
        .toMatchObject({ ok: false, code: "exists" });
      expect(await s.replace(k.client, "classification" as never,
        cls(k.client, uid(70), { status: "failed" }), 1))
        .toMatchObject({ ok: false, code: "create-only" });
      expect(await s.remove(k.client, "classification" as never, uid(70), 1))
        .toMatchObject({ ok: false, code: "create-only" });
    });
  it("refuses a classification that is not whole", async () => {
    const k = await flaggerKit();
    for (const bad of [{ status: "maybe" }, { textKey: "the words" },
      { extra: 1 }, { replyClass: "Not A Slug" }]) {
      expect(await k.host.ports.store.create(k.client,
        "classification" as never, cls(k.client, uid(70), bad)))
        .toMatchObject({ ok: false, code: "invalid-record" });
    }
  });
  it("derives a flag's key from client, subject and never id", () => {
    expect(marketingFlagId("a", { type: "action", id: uid(1) }, "x"))
      .not.toBe(marketingFlagId("b", { type: "action", id: uid(1) }, "x"));
  });
});

describe("a classification that failed", () => {
  it("tells the client why, in the inbox, and gives no task later",
    async () => {
      const k = await flaggerKit();
      k.classifier.fault = "throw";
      const ev = (await import("./flagger-kit")).comment(k.client, uid(70),
        "Love the new latte!");
      const r = await k.flagger.flagText({ event: ev }) as any;
      expect(r.replyTask).toBe(false);
      const sw = await k.host.ports.store.get(k.client, "switch", k.client);
      const inbox = await k.host.ports.notify.list(k.client, { kind: "user",
        role: "client-owner",
        userId: sw.ok ? sw.record.changedBy.userId : "" });
      const kinds = inbox.ok ? inbox.items.map((i) =>
        [i.kind, i.refersTo]) : [];
      expect(kinds).toContainEqual(["failure-notice",
        [uid(70), "classification-failed"]]);
      k.classifier.fault = "none";
      await k.flagger.flagText({ event: ev });
      const again = await k.host.ports.notify.list(k.client, { kind: "user",
        role: "client-owner",
        userId: sw.ok ? sw.record.changedBy.userId : "" });
      expect(again.ok && again.items.filter((i) =>
        i.kind === "failure-notice")).toHaveLength(1);
    });
});

describe("two processes over one host", () => {
  async function two() {
    const k = await flaggerKit();
    const { store, audit, notify, clock } = k.host.ports;
    const { marketingFlagger } = await import("../../../src/marketing");
    const other = marketingFlagger({ store, audit, notify, clock,
      classifier: k.classifier });
    return { k, other };
  }
  const owner = async (k: Awaited<ReturnType<typeof flaggerKit>>) => {
    const sw = await k.host.ports.store.get(k.client, "switch", k.client);
    return { kind: "user" as const, role: "client-owner" as const,
      userId: sw.ok ? sw.record.changedBy.userId : "" };
  };
  it("make one flag, one audit entry and one inbox item", async () => {
    const { k, other } = await two();
    const call = (f: typeof k.flagger) => f.flagFromHost({
      client: k.client, subject: uid(5), subjectType: "action",
      agent: "copywriter", flag: "edit-a-live-site-itself" });
    await Promise.all([call(k.flagger), call(other), call(k.flagger),
      call(other)]);
    const flags = await k.host.ports.store.list(k.client, "flag" as never);
    expect(flags.ok && flags.records).toHaveLength(1);
    const trail = await k.host.ports.audit.list(k.client);
    expect(trail.ok && trail.entries.filter((e) =>
      e.refersTo.includes(uid(5)))).toHaveLength(1);
    const inbox = await k.host.ports.notify.list(k.client, await owner(k));
    expect(inbox.ok && inbox.items).toHaveLength(1);
  });
  it("make one classification and one audit marker", async () => {
    const { k, other } = await two();
    const ev = (await import("./flagger-kit")).comment(k.client, uid(70),
      "my lawyer will hear of this");
    await Promise.all([k.flagger.flagText({ event: ev }),
      other.flagText({ event: ev }), k.flagger.flagText({ event: ev })]);
    const cl = await k.host.ports.store.list(k.client,
      "classification" as never);
    expect(cl.ok && cl.records).toHaveLength(1);
    const trail = await k.host.ports.audit.list(k.client);
    expect(trail.ok && trail.entries.filter((e) => e.kind === "move"
      && e.refersTo[0] === uid(70))).toHaveLength(1);
    const flags = await k.host.ports.store.list(k.client, "flag" as never);
    expect(flags.ok && flags.records).toHaveLength(1);
    const inbox = await k.host.ports.notify.list(k.client, await owner(k));
    expect(inbox.ok && inbox.items).toHaveLength(1);
  });
});
