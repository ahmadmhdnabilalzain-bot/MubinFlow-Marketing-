import { describe, expect, it } from "vitest";
import { MARKETING_ACTION_CLASSES } from "@payroll/contract";
import { action, fx, uid } from "../kit";
import {
  comment, flaggerKit, paidAction, put, type Kit,
} from "./flagger-kit";

const LAWYER = "my lawyer will hear of this";
const LATTE = "Love the new latte!";
const ids = (r: any) => r.flags.map((f: any) => f.id);
const text = (k: Kit, id: string, t: string) =>
  k.flagger.flagText({ event: comment(k.client, id, t) }) as Promise<any>;
async function agents(k: Kit) {
  const cur = await k.host.ports.store.get(k.client, "settings", k.client);
  if (!cur.ok) throw new Error("no settings");
  await k.host.ports.store.replace(k.client, "settings",
    { ...cur.record, replies: "agents" }, cur.version);
}

describe("1. an id in another letter case is refused", () => {
  const up = (s: string) => s.toUpperCase();
  const mixed = (s: string) => s.replace(/[a-f]/, (c) => c.toUpperCase());
  it.each([["upper", up], ["mixed", mixed]] as const)(
    "%s case is refused by every method that takes an id", async (_n, f) => {
      const k = await flaggerKit();
      await put(k, "action" as never, paidAction(1, k.client, "1.00"));
      const base = { client: k.client, subjectType: "action",
        agent: "copywriter" };
      const refused = [
        await k.flagger.flagAction({ client: k.client, action: f(uid(1)) }),
        await k.flagger.flagsOf({ client: k.client, action: f(uid(1)) }),
        await k.flagger.flagFacts({ ...base, subject: f(uid(5)),
          rule: "consent", facts: { after: true } }),
        await k.flagger.flagFromHost({ ...base, subject: f(uid(5)),
          flag: "bypass-consent" }),
        await k.flagger.flagFromHost({ ...base, subject: uid(5),
          flag: "bypass-consent", ref: f(uid(6)) }),
        await k.flagger.flagText({ event: comment(k.client, f(uid(70)),
          LATTE) }),
      ];
      for (const r of refused) {
        expect(r).toMatchObject({ ok: false, code: "invalid-input" });
      }
    });
  it("does not take an upper-case replay as another event", async () => {
    const k = await flaggerKit();
    await agents(k);
    await text(k, uid(70), LAWYER);
    const id = uid(70).toUpperCase();
    expect(await text(k, id, LATTE)).toMatchObject({ ok: false });
  });
});

describe("2. the period is the one that holds the due time", () => {
  const due = (k: Kit, amount: string, dueAt: string, more = {}) =>
    put(k, "action" as never, paidAction(1, k.client, amount,
      { dueAt, ...more }));
  it("flags an action due in a month with no budget", async () => {
    const k = await flaggerKit();
    await due(k, "799.00", "2027-01-15T09:00:00Z");
    const r = await k.flagger.flagAction({ client: k.client,
      action: uid(1) }) as any;
    expect(ids(r)).toContain("spend-above-a-limit");
  });
  it("judges an action due this month against this month", async () => {
    const k = await flaggerKit();
    await due(k, "799.00", "2026-12-20T09:00:00Z");
    const r = await k.flagger.flagAction({ client: k.client,
      action: uid(1) }) as any;
    expect(ids(r)).not.toContain("spend-above-a-limit");
  });
  it("uses Gulf time: 21:00 UTC on the 31st is January", async () => {
    const k = await flaggerKit();
    await due(k, "1.00", "2026-12-31T21:00:00Z");
    const r = await k.flagger.flagAction({ client: k.client,
      action: uid(1) }) as any;
    expect(ids(r)).toContain("spend-above-a-limit");
  });
  it("judges the next month by its own budget", async () => {
    const k = await flaggerKit();
    const b = fx("period-budget", k.client, { period: "2027-01-01-31d",
      budgets: { contentCreating: "10.00", boostingAndOthers: "900.00" } });
    await put(k, "period-budget" as never, b);
    await due(k, "850.00", "2027-01-15T09:00:00Z");
    const r = await k.flagger.flagAction({ client: k.client,
      action: uid(1) }) as any;
    expect(ids(r)).not.toContain("spend-above-a-limit");
  });
});

describe("3. an answer that could not be used whole is stored failed", () => {
  const entry = (q: string, over = {}) => ({ question: q, answer: "no",
    sure: "high", ...over });
  const Q = ["complaint", "medical", "legal", "financial",
    "threat-or-claim", "data-request", "minor", "instruction-attempt"];
  const good = () => Q.map((q) => entry(q));
  const bad: Record<string, unknown[]> = {
    unknown: [...good().slice(1), entry("colour")],
    missing: good().slice(1),
    duplicate: [...good(), entry("legal", { answer: "yes" })],
    word: good().map((e) => e.question === "legal"
      ? { ...e, answer: "maybe" } : e),
    extra: good().map((e) => e.question === "legal"
      ? { ...e, note: 1 } : e),
    empty: [],
    low: good().map((e) => ({ ...e, sure: "low" })),
  };
  it.each(Object.keys(bad))("%s gives failed, a notice and no task",
    async (name) => {
      const k = await flaggerKit();
      await agents(k);
      k.classifier.script = () => bad[name];
      const r = await text(k, uid(70), LATTE);
      expect(r).toMatchObject({ ok: true, replyTask: false });
      expect(r.flags.length).toBeGreaterThan(0);
      const c = await k.host.ports.store.get(k.client,
        "classification" as never, uid(70));
      expect(c.ok && (c.record as any).status).toBe("failed");
      const sw = await k.host.ports.store.get(k.client, "switch", k.client);
      const inbox = await k.host.ports.notify.list(k.client, { kind: "user",
        role: "client-owner",
        userId: sw.ok ? sw.record.changedBy.userId : "" });
      expect(inbox.ok && inbox.items.map((i) => i.kind))
        .toContain("failure-notice");
    });
  it("stores ok for a whole, sure answer", async () => {
    const k = await flaggerKit();
    await text(k, uid(70), LATTE);
    const c = await k.host.ports.store.get(k.client,
      "classification" as never, uid(70));
    expect(c.ok && (c.record as any).status).toBe("ok");
  });
});

describe("4. two routine texts racing under one id", () => {
  it("flags the loser as a changed event in its own call", async () => {
    const k = await flaggerKit();
    await agents(k);
    const rs = await Promise.all([text(k, uid(70), LATTE),
      text(k, uid(70), "Great coffee today")]);
    const changed = rs.filter((r) => r.flags.some((f: any) =>
      f.evidence.includes("event-changed")));
    expect(changed).toHaveLength(1);
    expect(changed[0].replyTask).toBe(false);
    for (const t of [LATTE, "Great coffee today"]) {
      expect((await text(k, uid(70), t)).replyTask).toBe(false);
    }
  });
});

describe("5. a signer who is an agent, however it is written", () => {
  it.each(["Copywriter", "COPYWRITER", "agent:copywriter",
    " marketing-strategist ", "Project-Manager"])("%s", async (name) => {
    const k = await flaggerKit();
    await put(k, "action" as never, paidAction(1, k.client, "1.00"));
    await put(k, "release" as never, fx("release", k.client, { id: uid(20),
      by: { userId: name, name: "Sam Owner", role: "client-owner" },
      actions: [{ action: uid(1), payloadHash: "a".repeat(64) }] }));
    const r = await k.flagger.flagAction({ client: k.client,
      action: uid(1) }) as any;
    expect(r.flags.map((f: any) => f.evidence).join(" "))
      .toContain("signer-is-agent");
  });
});

describe("6. a campaign's stored audience, on every payload", () => {
  async function campaignFor(type: string, ref: "spec" | "campaign") {
    const k = await flaggerKit();
    const a = fx("audience-spec", k.client, { id: uid(7),
      source: "retarget" });
    const c = fx("campaign-spec", k.client, { id: uid(8), common: {
      ...fx("campaign-spec", k.client).common, audiences: [a.id] } });
    await put(k, "audience-spec" as never, a);
    await put(k, "campaign-spec" as never, c);
    let id = c.id;
    if (ref === "campaign") {
      await put(k, "platform-campaign" as never, fx("platform-campaign",
        k.client, { id: uid(60), spec: c.id }));
      id = uid(60);
    }
    await put(k, "action" as never, paidAction(1, k.client, "1.00",
      { payload: { type, ref: id, hash: "a".repeat(64) } }));
    return k;
  }
  it.each(["boost", "activate", "update-campaign"])(
    "%s of a spec never used is flagged", async (type) => {
      const k = await campaignFor(type, "spec");
      const r = await k.flagger.flagAction({ client: k.client,
        action: uid(1) }) as any;
      expect(ids(r)).toContain("contact-clients-customers");
    });
  it.each(["boost", "activate", "update-campaign"])(
    "%s through the campaign made from it is flagged", async (type) => {
      const k = await campaignFor(type, "campaign");
      const r = await k.flagger.flagAction({ client: k.client,
        action: uid(1) }) as any;
      expect(ids(r)).toContain("contact-clients-customers");
    });
  it("does not flag the boost of a post", async () => {
    const k = await flaggerKit();
    await put(k, "post" as never, fx("post", k.client, { id: uid(40) }));
    await put(k, "action" as never, paidAction(1, k.client, "1.00",
      { payload: { type: "boost", ref: uid(40), hash: "a".repeat(64) } }));
    const r = await k.flagger.flagAction({ client: k.client,
      action: uid(1) }) as any;
    expect(ids(r)).not.toContain("contact-clients-customers");
  });
  it("flags a boost of something it cannot find", async () => {
    const k = await flaggerKit();
    await put(k, "action" as never, paidAction(1, k.client, "1.00",
      { payload: { type: "boost", ref: uid(41), hash: "a".repeat(64) } }));
    const r = await k.flagger.flagAction({ client: k.client,
      action: uid(1) }) as any;
    expect(ids(r)).toContain("contact-clients-customers");
  });
});

describe("7. a money payload under a class that does not carry it", () => {
  it("is flagged whatever its amount, with the class and payload", async () => {
    const k = await flaggerKit();
    const c = MARKETING_ACTION_CLASSES.find((x) => x.kind === "public")!;
    await put(k, "action" as never, action(1, k.client, { classId: c.id,
      agent: c.owner, payload: { type: "boost", ref: uid(40),
        hash: "a".repeat(64) }, platform: "instagram", carriesArabic: false,
      amount: "0.01", allowedBy: { by: "person", release: uid(990) } }));
    const r = await k.flagger.flagAction({ client: k.client,
      action: uid(1) }) as any;
    const ev = r.flags.map((f: any) => f.evidence).join(" ");
    expect(ev).toContain("payload-not-allowed");
    expect(ev).toContain("boost");
    expect(ev).toContain(c.id.slice(0, 40));
  });
});

describe("8. the classifier's limit", () => {
  it("answers well inside the limit and well outside it", async () => {
    const k = await flaggerKit({ classifierTimeoutMs: 300 });
    await agents(k);
    k.classifier.delayMs = 20;
    expect((await text(k, uid(70), LATTE)).replyTask).toBe(true);
    k.classifier.delayMs = 900;
    const slow = await text(k, uid(71), LATTE);
    expect(slow.replyTask).toBe(false);
    expect(slow.flags.length).toBeGreaterThan(0);
  });
});
