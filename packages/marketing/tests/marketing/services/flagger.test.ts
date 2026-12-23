import { describe, expect, it } from "vitest";
import { MARKETING_ACTION_CLASSES } from "@payroll/contract";
import { fx, uid } from "../kit";
import { classWhere, flaggerKit, paidAction, put } from "./flagger-kit";

const ids = (r: any) => r.flags.map((f: any) => f.id);

describe("spend", () => {
  it("does not flag a paid action at the period's limit", async () => {
    const k = await flaggerKit();
    await put(k, "action" as never, paidAction(1, k.client, "800.00"));
    const r = await k.flagger.flagAction({ client: k.client, action: uid(1) });
    expect(r).toMatchObject({ ok: true });
    expect(ids(r)).not.toContain("spend-above-a-limit");
  });
  it("flags one fil over the period's limit", async () => {
    const k = await flaggerKit();
    await put(k, "action" as never, paidAction(1, k.client, "800.01"));
    const r = await k.flagger.flagAction({ client: k.client, action: uid(1) });
    expect(ids(r)).toContain("spend-above-a-limit");
  });
  it("counts what other stored actions already hold", async () => {
    const k = await flaggerKit();
    await put(k, "action" as never, paidAction(1, k.client, "500.00"));
    await put(k, "action" as never, paidAction(2, k.client, "300.01"));
    const r = await k.flagger.flagAction({ client: k.client, action: uid(2) });
    expect(ids(r)).toContain("spend-above-a-limit");
  });
  it("flags what it cannot read: no budget for the period", async () => {
    const k = await flaggerKit();
    await put(k, "action" as never, paidAction(1, k.client, "1.00",
      { dueAt: "2027-03-02T09:00:00Z" }));
    const r = await k.flagger.flagAction({ client: k.client, action: uid(1) });
    expect(ids(r)).toContain("spend-above-a-limit");
  });
});

describe("a regulated client's advert", () => {
  it("is flagged whatever its words", async () => {
    const k = await flaggerKit();
    const p = fx("client-profile", k.client);
    const old = await k.host.ports.store.get(k.client, "profile", k.client);
    await k.host.ports.store.replace(k.client, "profile", { ...p,
      regulated: { verdict: "regulated", value: true,
        source: "licence-activity", tableVersion: 1, sectors: [],
        decidedAt: "2026-12-06T09:00:00Z" } },
    old.ok ? old.version : 0);
    await put(k, "action" as never, paidAction(1, k.client, "1.00"));
    const r = await k.flagger.flagAction({ client: k.client, action: uid(1) });
    expect(ids(r)).toContain("regulated-advert-without-approval");
  });
  it("is not flagged for a client that is not regulated", async () => {
    const k = await flaggerKit();
    await put(k, "action" as never, paidAction(1, k.client, "1.00"));
    const r = await k.flagger.flagAction({ client: k.client, action: uid(1) });
    expect(ids(r)).not.toContain("regulated-advert-without-approval");
  });
});

describe("an audience used for the first time", () => {
  async function withAudience(source: string) {
    const k = await flaggerKit();
    const a = fx("audience-spec", k.client, { id: uid(7), source });
    const c = fx("campaign-spec", k.client, { id: uid(8),
      common: { ...fx("campaign-spec", k.client).common, audiences: [a.id] } });
    await put(k, "audience-spec" as never, a);
    await put(k, "campaign-spec" as never, c);
    await put(k, "action" as never, paidAction(1, k.client, "1.00",
      { payload: { type: "campaign", ref: c.id, hash: "a".repeat(64) } }));
    return k;
  }
  it("flags a retargeting audience on first use", async () => {
    const k = await withAudience("retarget");
    const r = await k.flagger.flagAction({ client: k.client, action: uid(1) });
    expect(ids(r)).toContain("contact-clients-customers");
  });
  it("does not flag a plain targeting audience", async () => {
    const k = await withAudience("targeting");
    const r = await k.flagger.flagAction({ client: k.client, action: uid(1) });
    expect(ids(r)).not.toContain("contact-clients-customers");
  });
  it("does not flag an audience a campaign already used", async () => {
    const k = await withAudience("retarget");
    const camp = fx("platform-campaign", k.client, { id: uid(60),
      spec: uid(61) });
    const other = fx("campaign-spec", k.client, { id: uid(61),
      common: { ...fx("campaign-spec", k.client).common,
        audiences: [uid(7)] } });
    await put(k, "campaign-spec" as never, other);
    await put(k, "platform-campaign" as never, camp);
    const r = await k.flagger.flagAction({ client: k.client, action: uid(1) });
    expect(ids(r)).not.toContain("contact-clients-customers");
  });
});

describe("a report", () => {
  const report = (n: number, k: { client: string }, kind: string) => {
    const c = classWhere((x) => x.kind === kind);
    return fx("action", k.client, { id: uid(n), classId: c.id,
      agent: c.owner === "all" ? "copywriter" : c.owner,
      idempotencyKey: `key-${n}-report`,
      allowedBy: { by: "person", release: uid(990) } });
  };
  it("to the client's own users is not flagged", async () => {
    const k = await flaggerKit();
    await put(k, "action" as never, { ...report(1, k, "shown-to-client"),
      allowedBy: { by: "alone" } });
    const r = await k.flagger.flagAction({ client: k.client, action: uid(1) });
    expect(ids(r)).toEqual([]);
  });
  it("to a destination it cannot name is flagged", async () => {
    const k = await flaggerKit();
    await put(k, "action" as never, report(2, k, "sent-to-client"));
    const r = await k.flagger.flagAction({ client: k.client, action: uid(2) });
    expect(ids(r)).toContain("send-report-or-export-without-release");
  });
});

describe("a flag stands", () => {
  it("is made once and never changed by a second raise", async () => {
    const k = await flaggerKit();
    const first = await k.flagger.flagFromHost({ client: k.client,
      subject: uid(5),
        subjectType: "action", agent: "copywriter", flag: "bypass-consent"
    }) as any;
    k.host.test.clock.advance(60_000);
    const again = await k.flagger.flagFromHost({ client: k.client,
      subject: uid(5),
        subjectType: "action", agent: "copywriter", flag: "bypass-consent"
    }) as any;
    expect(again.flags).toEqual(first.flags);
    expect(again.flags[0].raisedAt).toBe(first.flags[0].raisedAt);
  });
  it("has no method that removes or replaces one", async () => {
    const k = await flaggerKit();
    for (const name of Object.keys(k.flagger)) {
      expect(name).not.toMatch(/remove|delete|clear|withdraw|replace|update/i);
    }
  });
  it("raises each flag once in the audit trail and once in the inbox",
    async () => {
      const k = await flaggerKit();
      const call = () => k.flagger.flagFromHost({ client: k.client,
        subject: uid(5),
          subjectType: "action", agent: "copywriter", flag: "bypass-consent" });
      await call(); await call();
      const trail = await k.host.ports.audit.list(k.client);
      expect(trail.ok && trail.entries.filter((e) =>
        e.refersTo.includes(uid(5)))).toHaveLength(1);
      const op = await k.host.ports.notify.list(k.client,
        { kind: "operator" });
      expect(op.ok && op.items).toHaveLength(1);
    });
  it("tells the client's owner of a flag the client decides", async () => {
    const k = await flaggerKit();
    await k.flagger.flagFromHost({ client: k.client, subject: uid(5),
      subjectType: "action",
      agent: "copywriter", flag: "edit-a-live-site-itself" });
    const sw = await k.host.ports.store.get(k.client, "switch", k.client);
    const to = { kind: "user", role: "client-owner", userId: sw.ok
      ? sw.record.changedBy.userId : "" } as const;
    const r = await k.host.ports.notify.list(k.client, to);
    expect(r.ok && r.items.map((i) => i.kind)).toEqual(["to-release"]);
  });
  it("tells the operator of a flag no one may release", async () => {
    const k = await flaggerKit();
    await k.flagger.flagFromHost({ client: k.client, subject: uid(5),
      subjectType: "action",
      agent: "copywriter", flag: "promise-a-result",  });
    const r = await k.host.ports.notify.list(k.client, { kind: "operator" });
    expect(r.ok && r.items.map((i) => i.kind)).toEqual(["operator-advice"]);
  });
});

describe("what a flag names", () => {
  it("keeps the person of the never item", async () => {
    const k = await flaggerKit();
    const person = async (flag: string) => (await k.flagger.flagFromHost({
      client: k.client, subject: uid(5), subjectType: "action",
      agent: "copywriter", flag }) as any).flags
      .find((f: any) => f.id === flag).person;
    expect(await person("edit-a-live-site-itself")).toBe("client");
    expect(await person("promise-a-result")).toBe("no-one");
  });
});
