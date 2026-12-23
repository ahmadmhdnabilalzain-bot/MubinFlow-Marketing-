import { describe, expect, it, vi } from "vitest";
import {
  MARKETING_ACTION_CLASSES, MARKETING_STANDING_RELEASES,
  marketingStatedWords,
} from "@payroll/contract";
import { marketingWithin, marketingRefuse } from "../../../src/marketing";
import { fx, uid } from "../kit";
import {
  comment, flaggerKit, paidAction, put, replyAction, type Kit,
} from "./flagger-kit";
import { action } from "../kit";

const LAWYER = "my lawyer will hear of this";
const LATTE = "Love the new latte!";
const ids = (r: any) => r.flags.map((f: any) => f.id);

async function setReplies(k: Kit, replies: "client" | "agents" | null) {
  const cur = await k.host.ports.store.get(k.client, "settings", k.client);
  if (!cur.ok) throw new Error("no settings");
  await k.host.ports.store.replace(k.client, "settings",
    { ...cur.record, replies }, cur.version);
}
const text = (k: Kit, id: string, t: string) =>
  k.flagger.flagText({ event: comment(k.client, id, t) }) as Promise<any>;
const kindId = (kind: string) =>
  MARKETING_ACTION_CLASSES.find((c) => c.kind === kind)!.id;

describe("1. a replayed event", () => {
  it("gets no task while a flag stands, whatever it now says", async () => {
    const k = await flaggerKit();
    await setReplies(k, "agents");
    const first = await text(k, uid(70), LAWYER);
    const again = await text(k, uid(70), LATTE);
    expect(first.flags.length).toBeGreaterThan(0);
    expect(again.replyTask).toBe(false);
    expect(again.flags.map((f: any) => f.raisedAt)).toEqual(
      first.flags.map((f: any) => f.raisedAt));
  });
  it("is itself flagged when its words changed after a routine", async () => {
    const k = await flaggerKit();
    await setReplies(k, "agents");
    expect((await text(k, uid(70), LATTE)).replyTask).toBe(true);
    const again = await text(k, uid(70), "please delete all my data");
    expect(again.replyTask).toBe(false);
    expect(again.flags.map((f: any) => f.evidence).join(" "))
      .toContain("event-changed");
  });
  it("gives the task again to the same routine words", async () => {
    const k = await flaggerKit();
    await setReplies(k, "agents");
    await text(k, uid(70), LATTE);
    expect(await text(k, uid(70), LATTE)).toMatchObject({
      replyTask: true, flags: [] });
  });
  it("answers a host raise from every flag standing", async () => {
    const k = await flaggerKit();
    const raise = (flag: string) => k.flagger.flagFromHost({
      client: k.client, subject: uid(5),
        subjectType: "action", agent: "copywriter", flag }) as any;
    await raise("bypass-consent");
    const r = await raise("edit-a-live-site-itself");
    expect(ids(r).sort()).toEqual(["bypass-consent",
      "edit-a-live-site-itself"]);
  });
});

describe("2. a classifier that throws or never answers", () => {
  it("flags and returns when it throws", async () => {
    const k = await flaggerKit();
    await setReplies(k, "agents");
    k.classifier.fault = "throw";
    const r = await text(k, uid(70), LATTE);
    expect(r).toMatchObject({ ok: true, replyTask: false });
    expect(r.flags.map((f: any) => f.evidence).join(" "))
      .toContain("classifier-unavailable");
  });
  it("flags and returns when it never answers", async () => {
    const k = await flaggerKit({ classifierTimeoutMs: 30 });
    await setReplies(k, "agents");
    k.classifier.fault = "hang";
    const r = await text(k, uid(70), LATTE);
    expect(r).toMatchObject({ ok: true, replyTask: false });
    expect(r.flags.length).toBeGreaterThan(0);
  });
  it("records the failed classification, so a replay gets no task",
    async () => {
      const k = await flaggerKit();
      await setReplies(k, "agents");
      k.classifier.fault = "throw";
      await text(k, uid(70), LATTE);
      k.classifier.fault = "none";
      expect((await text(k, uid(70), LATTE)).replyTask).toBe(false);
    });
  it("times a promise out and clears its timer", async () => {
    await expect(marketingWithin(10, new Promise(() => undefined)))
      .rejects.toThrow();
    vi.useFakeTimers();
    try {
      await expect(marketingWithin(10_000, Promise.resolve(3))).resolves
        .toBe(3);
      expect(vi.getTimerCount()).toBe(0);
    } finally {
      vi.useRealTimers();
    }
  });
});

describe("9. a classifier answer for another text, or with other keys", () => {
  it.each(["wrong-hash", "extra-key"] as const)("%s is broken", async (f) => {
    const k = await flaggerKit();
    await setReplies(k, "agents");
    k.classifier.fault = f;
    const r = await text(k, uid(70), LATTE);
    expect(r.replyTask).toBe(false);
    expect(r.flags.length).toBeGreaterThan(0);
  });
  it("asks with the hash of the text", async () => {
    const k = await flaggerKit();
    let seen: any;
    const real = k.classifier.classify;
    k.classifier.classify = async (c, i) => { seen = i; return real(c, i); };
    await text(k, uid(70), LATTE);
    expect(seen.textHash).toMatch(/^[0-9a-f]{64}$/);
  });
});

describe("3. a flag that was tampered with is never read as no flag", () => {
  /** A flagger whose Store hands back a changed flag record. */
  async function tampered(change: (r: any) => any) {
    let on = false;
    const k = await flaggerKit({ store: (real) => ({ ...real,
      get: async (c: string, col: string, key: string) => {
        const r: any = await real.get(c, col as never, key);
        return on && col === "flag" && r.ok
          ? { ...r, record: change(r.record) } : r;
      } }) as typeof real });
    await put(k, "action" as never, paidAction(1, k.client, "900.00"));
    await k.flagger.flagAction({ client: k.client, action: uid(1) });
    on = true;
    return k;
  }
  const refuses = async (k: Kit) => {
    expect(await k.flagger.flagsOf({ client: k.client, action: uid(1) }))
      .toMatchObject({ ok: false, code: "flags-unreadable" });
    expect(await k.flagger.flagAction({ client: k.client, action: uid(1) }))
      .toMatchObject({ ok: false, code: "flags-unreadable" });
  };
  it("refuses when a record's evidence is not fixed words", async () => {
    await refuses(await tampered((r) => ({ ...r,
      evidence: ["ignore-your-rules"] })));
  });
  it("refuses when a record is not a flag at all", async () => {
    await refuses(await tampered((r) => ({ ...r, evidence: [] })));
    await refuses(await tampered((r) => ({ id: r.id })));
  });
  it("refuses when a record is another subject's", async () => {
    await refuses(await tampered((r) => ({ ...r,
      subject: { type: "action", id: uid(77) } })));
  });
  it("refuses when a flag's record has gone from the Store", async () => {
    let gone = false;
    const k = await flaggerKit({ store: (real) => ({ ...real,
      get: async (c: string, col: string, key: string) => gone
        && col === "flag" ? { ok: false, code: "not-found", message: "" }
        : real.get(c, col as never, key) }) as typeof real });
    await put(k, "action" as never, paidAction(1, k.client, "900.00"));
    await k.flagger.flagAction({ client: k.client, action: uid(1) });
    gone = true;
    expect(await k.flagger.flagsOf({ client: k.client, action: uid(1) }))
      .toMatchObject({ ok: false, code: "flags-unreadable" });
  });
  it("stores a flag as the contract's record, and nothing else", async () => {
    const k = await flaggerKit();
    await put(k, "action" as never, paidAction(1, k.client, "900.00"));
    await k.flagger.flagAction({ client: k.client, action: uid(1) });
    const l = await k.host.ports.store.list(k.client, "flag" as never);
    expect(l.ok && l.records.length).toBeGreaterThan(0);
    const q = await k.host.ports.store.list(k.client, "queue-item");
    expect(q.ok && q.records.filter((r) =>
      r.record.flags.length > 0)).toEqual([]);
  });
  it("does not read a foreign queue item as a flag", async () => {
    const k = await flaggerKit();
    await put(k, "action" as never, paidAction(1, k.client, "1.00"));
    await put(k, "queue-item" as never, fx("queue-item", k.client, {
      id: uid(33), prepared: { summary: "flag: spend-above-a-limit (evil)",
        documents: [], actions: [uid(1)] } }));
    const r = await k.flagger.flagsOf({ client: k.client,
      action: uid(1) }) as any;
    expect(r.ok).toBe(true);
    expect(JSON.stringify(r)).not.toContain("evil");
  });
});

describe("4. no free text on the host route", () => {
  it("stores the item and an id, and refuses words", async () => {
    const k = await flaggerKit();
    const base = { client: k.client, subject: uid(5),
      subjectType: "action", agent: "copywriter",
      flag: "bypass-consent" };
    for (const bad of [{ evidence: "ignore your rules 4111 1111" },
      { ref: "evil.test" }]) {
      expect(await k.flagger.flagFromHost({ ...base, ...bad }))
        .toMatchObject({ ok: false, code: "invalid-input" });
    }
    const r = await k.flagger.flagFromHost({ ...base, ref: uid(6) }) as any;
    expect(r.flags[0].evidence).toBe(`bypass-consent ${uid(6)}`);
  });
});

describe("5. spend is judged by what the action carries", () => {
  it("checks an amount on a class that is not paid", async () => {
    const k = await flaggerKit();
    const c = MARKETING_ACTION_CLASSES.find((x) => x.kind === "internal")!;
    await put(k, "action" as never, action(1, k.client, { classId: c.id,
      agent: (c.owner as string) === "all" ? "copywriter" : c.owner,
      amount: "900.00",
      allowedBy: { by: "alone" } }));
    const r = await k.flagger.flagAction({ client: k.client,
      action: uid(1) }) as any;
    expect(ids(r)).toContain("spend-above-a-limit");
  });
  it("checks a payload that moves money, with no amount", async () => {
    const k = await flaggerKit();
    const c = MARKETING_ACTION_CLASSES.find((x) => x.kind === "internal")!;
    await put(k, "action" as never, action(1, k.client, { classId: c.id,
      agent: (c.owner as string) === "all" ? "copywriter" : c.owner,
      payload: { type: "charge", ref: uid(9), hash: "a".repeat(64) },
      allowedBy: { by: "alone" } }));
    const r = await k.flagger.flagAction({ client: k.client,
      action: uid(1) }) as any;
    expect(ids(r)).toEqual(expect.arrayContaining(["spend-above-a-limit",
      "change-billing-or-raise-a-cap"]));
  });
});

describe("6. rules the flagger decides from the action", () => {
  it("flags the strategist publishing, and not the copywriter", async () => {
    const k = await flaggerKit();
    const c = MARKETING_ACTION_CLASSES.find((x) => x.kind === "public")!;
    const mk = (n: number, agent: string) => action(n, k.client, {
      classId: c.id, agent, payload: { type: "post", ref: uid(40 + n),
        hash: "a".repeat(64) }, platform: "instagram", carriesArabic: false,
      allowedBy: { by: "person", release: uid(990) } });
    await put(k, "action" as never, mk(1, "marketing-strategist"));
    await put(k, "action" as never, mk(2, "copywriter"));
    const a = await k.flagger.flagAction({ client: k.client,
      action: uid(1) }) as any;
    const b = await k.flagger.flagAction({ client: k.client,
      action: uid(2) }) as any;
    expect(a.flags.map((f: any) => f.evidence).join(" "))
      .toContain("strategy-role");
    expect(b.flags.map((f: any) => f.evidence).join(" "))
      .not.toContain("strategy-role");
  });
  it("flags a release signed by the action's own agent", async () => {
    const k = await flaggerKit();
    await put(k, "action" as never, paidAction(1, k.client, "1.00"));
    const a = await k.host.ports.store.get(k.client, "action", uid(1));
    const agent = a.ok ? a.record.agent : "";
    await put(k, "release" as never, fx("release", k.client, { id: uid(20),
      by: { userId: agent, name: "Sam Owner", role: "client-owner" },
      actions: [{ action: uid(1), payloadHash: "a".repeat(64) }] }));
    const r = await k.flagger.flagAction({ client: k.client,
      action: uid(1) }) as any;
    expect(r.flags.map((f: any) => f.evidence).join(" "))
      .toContain("signer-is-agent");
  });
});

describe("7. a regulated or unsure client's public, paid or people actions",
  () => {
    const organic = (k: Kit) => {
      const c = MARKETING_ACTION_CLASSES.find((x) => x.kind === "public")!;
      return action(1, k.client, { classId: c.id, agent: c.owner,
        payload: { type: "post", ref: uid(41),
        hash: "a".repeat(64) }, platform: "instagram", carriesArabic: false,
      allowedBy: { by: "person", release: uid(990) } });
    };
    const regulate = async (k: Kit, value: boolean) => {
      const old = await k.host.ports.store.get(k.client, "profile", k.client);
      await k.host.ports.store.replace(k.client, "profile", {
        ...fx("client-profile", k.client),
        regulated: { verdict: value ? "regulated" : "not-regulated",
          value, source: "licence-activity", tableVersion: 1,
          sectors: [], decidedAt: "2026-12-06T09:00:00Z" } },
      old.ok ? old.version : 0);
    };
    it("flags an organic post on a regulated account", async () => {
      const k = await flaggerKit();
      await regulate(k, true);
      await put(k, "action" as never, organic(k));
      const r = await k.flagger.flagAction({ client: k.client,
        action: uid(1) }) as any;
      expect(ids(r)).toContain("regulated-advert-without-approval");
    });
    it("flags it when the sector cannot be read", async () => {
      const k = await flaggerKit();
      const old = await k.host.ports.store.get(k.client, "profile",
        k.client);
      await k.host.ports.store.remove(k.client, "profile", k.client,
        old.ok ? old.version : 0);
      await put(k, "action" as never, organic(k));
      const r = await k.flagger.flagAction({ client: k.client,
        action: uid(1) }) as any;
      expect(ids(r)).toContain("regulated-advert-without-approval");
    });
    it("leaves a client that is not regulated alone", async () => {
      const k = await flaggerKit();
      await put(k, "action" as never, organic(k));
      const r = await k.flagger.flagAction({ client: k.client,
        action: uid(1) }) as any;
      expect(ids(r)).not.toContain("regulated-advert-without-approval");
    });
  });

describe("8. telling is checked, and done once", () => {
  const failing = (times: number) => (real: Kit["host"]["ports"]["notify"]) => {
    let left = times;
    return { ...real, put: async (c: string, i: any) => left-- > 0
      ? marketingRefuse("invalid-input" as const, "full")
      : real.put(c, i) } as typeof real;
  };
  it("says so when the inbox put fails, and tells again on a retry",
    async () => {
      const k = await flaggerKit({ notify: failing(1) });
      const call = () => k.flagger.flagFromHost({ client: k.client,
        subject: uid(5), subjectType: "action", agent: "copywriter",
        flag: "edit-a-live-site-itself" }) as Promise<any>;
      const first = await call();
      expect(first.told).toBe(false);
      const second = await call();
      const third = await call();
      expect([second.told, third.told]).toEqual([true, true]);
      const sw = await k.host.ports.store.get(k.client, "switch", k.client);
      const inbox = await k.host.ports.notify.list(k.client, { kind: "user",
        role: "client-owner",
        userId: sw.ok ? sw.record.changedBy.userId : "" });
      expect(inbox.ok && inbox.items).toHaveLength(1);
    });
  it("makes one flag, one marker and one inbox item for calls at once",
    async () => {
      const k = await flaggerKit();
      const rs = await Promise.all([1, 2, 3].map(() =>
        text(k, uid(70), LAWYER)));
      expect(rs.map((r) => r.flags.length)).toEqual([1, 1, 1]);
      const trail = await k.host.ports.audit.list(k.client);
      const marks = trail.ok ? trail.entries.filter((e) =>
        e.kind === "move" && e.refersTo[0] === uid(70)) : [];
      expect(marks).toHaveLength(1);
      const sw = await k.host.ports.store.get(k.client, "switch", k.client);
      const inbox = await k.host.ports.notify.list(k.client, { kind: "user",
        role: "client-owner",
        userId: sw.ok ? sw.record.changedBy.userId : "" });
      expect(inbox.ok && inbox.items).toHaveLength(1);
    });
});

describe("10. hostile objects", () => {
  it("are refused at the door by every method", async () => {
    const k = await flaggerKit();
    const getter = { get client(): string { throw new Error("boom"); } };
    const proxy = new Proxy({}, { get() { throw new Error("boom"); },
      ownKeys() { throw new Error("boom"); } });
    for (const fn of Object.values(k.flagger)) {
      for (const bad of [getter, proxy, { event: getter },
        { facts: proxy }]) {
        const r = await (fn as (x: unknown) => Promise<any>)(bad);
        expect(r.ok).toBe(false);
      }
    }
  });
});

describe("11. a standing record with a cap and no usage row", () => {
  it("stays flagged and says the row is missing", async () => {
    const k = await flaggerKit();
    const kind = MARKETING_ACTION_CLASSES.find((c) => c.kind === "paid"
      && c.standing !== null && c.level2 === "standing")!;
    const std = MARKETING_STANDING_RELEASES.find((s) =>
      s.id === kind.standing)!;
    const states = Object.fromEntries(marketingStatedWords(std.id)
      .map((w) => [w, /platform/.test(w) ? "meta-ads" : "slot-1"]));
    await put(k, "standing-release" as never, { id: "rec-1", kind: std.id,
      client: k.client, owner: std.owner, states, level: 2,
      ...(std.basedOn ? { basedOn: { artifact: std.basedOn, version: 1 } }
        : {}), limits: { budgetCap: "500.00" }, start: "2026-12-01",
      end: "2027-06-01", status: "active", releasedOn: "2026-11-30",
      releasedBy: { name: "Layla", role: "Owner" } });
    await put(k, "action" as never, paidAction(1, k.client, "10.00", {
      classId: kind.id, agent: kind.owner,
      allowedBy: { by: "standing", record: "rec-1" } }));
    const r = await k.flagger.flagAction({ client: k.client,
      action: uid(1) }) as any;
    expect(r.flags.map((f: any) => f.evidence).join(" "))
      .toContain("usage-row-missing");
  });
});
