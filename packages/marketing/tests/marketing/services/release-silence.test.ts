import { describe, expect, it } from "vitest";
import {
  marketingChanges, marketingSilenceSent, marketingSilenceNote,
  marketingSilenceSettingOf,
  marketingSilenceSweep,
  marketingWorker,
} from "../../../src/marketing";
import { action, fx, uid } from "../kit";
import { peopleRig, setSwitch, storePost } from "./people-kit";
import { marketingPayloadHash } from "@payroll/contract";
import { QUOTA } from "./worker-kit";

type R = Awaited<ReturnType<typeof peopleRig>>;
const sh = (a: any) => ({ action: a.id, hash: a.payload.hash });
const get = async (r: R, id: string) =>
  ((await r.host.ports.store.get(r.client, "action", id)) as any).record;
const verdict = async (r: R, v: "not-regulated" | "unsure") => {
  const g: any = await r.host.ports.store.get(r.client, "profile", r.client);
  const regulated = v === "unsure" ? { verdict: v, source: "client-stated",
    sectors: [], decidedAt: "2026-12-05T09:00:00Z" }
    : { verdict: v, value: false, source: "operator", sectors: [],
      decidedAt: "2026-12-05T09:00:00Z", earlier: "unsure",
      confirmedBy: { userId: "u-op-1", name: "Olu", role: "operator" } };
  const w = await r.host.ports.store.replace(r.client, "profile",
    { ...g.record, regulated }, g.version);
  if (!w.ok) throw new Error(w.message);
};
const held = { state: "held" };
const hours = (r: R, at: string) => r.host.test.clock.set(at);
const sweep = (r: R, window?: number | "never") => marketingSilenceSweep(
  r.ports as any, r.client, r.host.test.clock.peek(), window);

describe("a person's release moves the action", () => {
  it("allows it by that person, naming the release, in one step",
    async () => {
      const r = await peopleRig();
      const a = await storePost(r, 1, held);
      const out: any = await r.queue.release({ session: r.owner,
        client: r.client, shown: [sh(a)] });
      expect(out.ok).toBe(true);
      const l: any = await r.host.ports.store.list(r.client, "release");
      expect(await get(r, a.id)).toMatchObject({ state: "stored",
        allowedBy: { by: "person", release: l.records[0].record.id } });
    });
  it("lets the operator's release move what asks for the operator",
    async () => {
      const r = await peopleRig();
      const st: any = await r.host.ports.store.get(r.client, "settings",
        r.client);
      await r.host.ports.store.replace(r.client, "settings",
        { ...st.record, replies: "agents" }, st.version);
      const body = { type: "reply", conversation: uid(80), words: "Hi.",
        replyClass: "opening-hours" };
      const { marketingPayloadHash } = await import("@payroll/contract");
      const hash = marketingPayloadHash("reply", body);
      const ref = { type: "reply" as const, ref: uid(90), hash };
      await r.host.ports.store.create(r.client, "payload",
        { client: r.client, ref, body });
      const a = action(8, r.client, { classId: "send-escalation-reply",
        agent: "managing-director", payload: ref, state: "held",
        allowedBy: { by: "awaiting", person: "operator" } });
      const made = await r.host.ports.store.create(r.client, "action", a);
      expect(made.ok, JSON.stringify(made)).toBe(true);
      const out: any = await r.queue.release({ session: r.operator,
        client: r.client, shown: [sh(a)] });
      expect(out.ok, JSON.stringify(out)).toBe(true);
      expect((await get(r, a.id)).allowedBy.by).toBe("person");
    });
  it("puts it back to awaiting when the release is withdrawn", async () => {
    const r = await peopleRig();
    const a = await storePost(r, 3, held);
    await r.queue.release({ session: r.owner, client: r.client,
      shown: [sh(a)] });
    const l: any = await r.host.ports.store.list(r.client, "release");
    const w: any = await r.queue.withdraw({ session: r.owner,
      client: r.client, release: l.records[0].record.id, action: a.id });
    expect(w.ok).toBe(true);
    expect(await get(r, a.id)).toMatchObject({ state: "held",
      allowedBy: { by: "awaiting", person: "client" } });
    // and a second release moves it again
    expect(((await r.queue.release({ session: r.owner, client: r.client,
      shown: [sh(a)] })) as any).ok).toBe(true);
    expect((await get(r, a.id)).allowedBy.by).toBe("person");
  });
  it("is cancelled, with the reason, when the person returns it",
    async () => {
      const r = await peopleRig();
      await setSwitch(r, { planApproved: false });
      const post = fx("post", r.client, { id: uid(901), state: "ready" });
      await r.host.ports.store.create(r.client, "post", post);
      const a = await storePost(r, 4, { ...held, payload: { ...(await
        storePost(r, 5)).payload, ref: uid(901) } });
      const ch = marketingChanges(r.ports as any);
      const out: any = await ch.ask({ session: r.owner, client: r.client,
        id: uid(500), about: { type: "piece", action: a.id },
        wordsData: "Say oat milk." });
      expect(out.ok, JSON.stringify(out)).toBe(true);
      expect(await get(r, a.id)).toMatchObject({ state: "cancelled",
        answerData: { outcome: "returned", reason: "Say oat milk." } });
    });
});

/** A held post that a client may release, with the platform's limit
 * stated so that the worker may send it. */
async function awaitingPost(r: R, n: number) {
  const s = r.host.ports.store;
  const caps: any = await s.list(r.client, "capability");
  for (const c of caps.records) await s.replace(r.client, "capability",
    { ...c.record, quota: QUOTA }, c.version);
  const post = fx("post", r.client, { id: uid(950 + n), state: "ready" });
  await s.create(r.client, "post", post);
  const body = (({ state: _s, platformPostId: _p, ...x }) => x)(post);
  const a = action(60 + n, r.client, { classId:
    "publish-post-made-after-calendar-release", agent:
    "social-media-manager", payload: { type: "post", ref: post.id,
      hash: marketingPayloadHash("post", body as never) },
  platform: post.platform, item: { type: "calendar-slot", id: "s-1" },
  carriesArabic: false, dueAt: "2026-12-06T08:00:00Z", state: "held",
  notAfter: "2026-12-09T08:00:00Z", idempotencyKey: `key-rel-${n}-demo`,
  allowedBy: { by: "awaiting", person: "client" } });
  expect((await s.create(r.client, "action", a)).ok).toBe(true);
  const worker = marketingWorker(r.host.ports, r.host.capabilities.worker);
  return { a, run: () => worker.runClient({ client: r.client }) as any };
}

describe("the worker carries a released action out once", () => {
  it("across two runs of one process, and a third", async () => {
    const r = await peopleRig();
    const { a, run } = await awaitingPost(r, 1);
    // while it waits nothing is sent
    await run();
    expect(r.host.test.connector.actedCount()).toBe(0);
    expect((await get(r, a.id)).allowedBy.by).toBe("awaiting");
    expect(((await r.queue.release({ session: r.owner, client: r.client,
      shown: [sh(a)] })) as any).ok).toBe(true);
    const both = await Promise.all([run(), run()]);
    expect(both.map((x: any) => x.results.length).sort()[0]).toBe(0);
    expect((await get(r, a.id)).state).toBe("done");
    expect(r.host.test.connector.actedCount()).toBe(1);
    expect((await run()).results).toEqual([]);
    expect(r.host.test.connector.actedCount()).toBe(1);
  });
  it("and one released by silence the same way", async () => {
    const r = await peopleRig();
    await verdict(r, "not-regulated");
    const { a, run } = await awaitingPost(r, 2);
    await r.queue.list({ session: r.owner, client: r.client });
    hours(r, "2026-12-08T10:00:00.000Z");
    expect((await sweep(r)).length).toBe(1);
    await Promise.all([run(), run()]);
    expect((await get(r, a.id)).state).toBe("done");
    expect(r.host.test.connector.actedCount()).toBe(1);
  });
});

describe("silence releases a held piece", () => {
  const rigged = async (n = 1, more = {}) => {
    const r = await peopleRig();
    await verdict(r, "not-regulated");
    const a = await storePost(r, n, { ...held, ...more });
    await r.queue.list({ session: r.owner, client: r.client });
    return { r, a };
  };
  it("after the hours, naming the setting and the hours, and tells",
    async () => {
      const { r, a } = await rigged();
      const q: any = await r.queue.list({ session: r.owner });
      expect(q.entries[0].prepared.silence).toMatchObject({
        releases: true, hours: 48, setting: "silenceApprovesAfterHours",
        at: "2026-12-08T09:00:00.000Z" });
      hours(r, "2026-12-08T08:59:00.000Z");
      expect(await sweep(r)).toEqual([]);
      hours(r, "2026-12-08T10:00:00.000Z");
      const done = await sweep(r);
      expect(done).toEqual([{ action: a.id, hours: 49, window: 48 }]);
      expect(await get(r, a.id)).toMatchObject({ state: "stored",
        allowedBy: { by: "silence-rule", setting:
          "silenceApprovesAfterHours", hours: 48 } });
      expect(await marketingSilenceSent(r.host.ports.store, r.client))
        .toEqual([{ action: a.id, platform: "instagram", says: "It went "
          + "out because no answer came within 48 hours (your silence "
          + "setting)." }]);
      const au: any = await r.host.ports.audit.list(r.client);
      expect(JSON.stringify(au)).toContain(a.id);
      expect(await sweep(r)).toEqual([]);
    });
  it("honours the client's own hours and never", async () => {
    const { r } = await rigged(2, { notAfter: "2026-12-12T08:00:00Z" });
    hours(r, "2026-12-08T10:00:00.000Z");
    expect(await sweep(r, 72)).toEqual([]);
    expect(await sweep(r, "never")).toEqual([]);
    hours(r, "2026-12-09T10:00:00.000Z");
    expect((await sweep(r, 72)).length).toBe(1);
  });
  it("lets a client lengthen the hours, never go below 48",
    async () => {
      const { r, a } = await rigged(4);
      hours(r, "2026-12-07T20:00:00.000Z");
      expect(await sweep(r, 6)).toEqual([]);
      hours(r, "2026-12-08T10:00:00.000Z");
      expect(await sweep(r, 6)).toEqual([{ action: a.id, hours: 49,
        window: 48 }]);
    });
  const choose = async (r: any, hours: number | null) => {
    const st: any = await r.host.ports.store.get(r.client, "settings",
      r.client);
    await r.host.ports.store.replace(r.client, "settings",
      { ...st.record, silenceApprovesAfterHours: hours }, st.version);
  };
  it("keeps the date the screen told when the choice shortens",
    async () => {
      const { r } = await rigged(6, { notAfter: "2026-12-12T08:00:00Z" });
      await choose(r, 72);
      await r.queue.list({ session: r.owner, client: r.client });
      hours(r, "2026-12-08T10:00:00.000Z");
      expect(await sweep(r, 48)).toEqual([]);
      hours(r, "2026-12-09T10:00:00.000Z");
      expect((await sweep(r, 48)).length).toBe(1);
    });
  it("releases nothing told as never until the screen tells a date",
    async () => {
      const { r } = await rigged(7, { notAfter: "2026-12-14T08:00:00Z" });
      await choose(r, null);
      await r.queue.list({ session: r.owner, client: r.client });
      hours(r, "2026-12-09T10:00:00.000Z");
      await choose(r, 48);
      expect(await sweep(r, 48)).toEqual([]);
      await r.queue.list({ session: r.owner, client: r.client });
      expect(await sweep(r, 48)).toEqual([]);
      hours(r, "2026-12-11T11:00:00.000Z");
      expect((await sweep(r, 48)).length).toBe(1);
    });
  it("says nothing goes out while the setting cannot be read",
    async () => {
      const { r } = await rigged(8);
      const real = r.host.ports.store.get.bind(r.host.ports.store);
      const note = marketingSilenceNote(
        (await real(r.client, "action", (await r.host.ports.store.list(
          r.client, "action") as any).records[0].record.id) as any).record,
        { persons: ["client"], now: r.host.test.clock.peek(),
          regulated: false, ...await marketingSilenceSettingOf({
            get: async () => ({ ok: false, code: "transaction-failed" }),
          } as never, r.client) });
      expect(note).toMatchObject({ releases: false,
        why: "setting-unread" });
      expect(String(note["message"])).not.toMatch(/48/);
    });
  it("is refused for a regulated or unsure client", async () => {
    const { r, a } = await rigged(3);
    await verdict(r, "unsure");
    hours(r, "2026-12-08T10:00:00.000Z");
    const q: any = await r.queue.list({ session: r.owner });
    expect(q.entries[0].prepared.silence).toMatchObject({ releases: false,
      why: "person-releases" });
    expect(await sweep(r)).toEqual([]);
    expect((await get(r, a.id)).allowedBy).toEqual({ by: "awaiting",
      person: "client" });
  });
  it("is refused for a reply and for what spends money", async () => {
    const { r } = await rigged(4);
    const reply = action(70, r.client, { classId:
      "send-reply-in-listed-classes", agent: "social-media-manager",
    payload: { type: "reply", ref: uid(971), hash: "a".repeat(64) },
    platform: "instagram", item: { type: "reply-class", id: "opening-hours" },
    carriesArabic: false, state: "held", shownAt: "2026-12-06T09:00:00Z",
    allowedBy: { by: "awaiting", person: "client" } });
    const paid = action(71, r.client, { classId: "run-creative-in-paid",
      agent: "creative-director", payload: { type: "boost", ref: uid(972),
        hash: "b".repeat(64) }, platform: "instagram", amount: "10.00",
      item: { type: "campaign", id: uid(973) }, carriesArabic: false,
      state: "held", shownAt: "2026-12-06T09:00:00Z",
      allowedBy: { by: "awaiting", person: "client" } });
    for (const x of [reply, paid]) {
      expect((await r.host.ports.store.create(r.client, "action", x)).ok)
        .toBe(true);
    }
    hours(r, "2026-12-08T10:00:00.000Z");
    const done = await sweep(r);
    expect(done.map((d) => d.action)).not.toContain(reply.id);
    expect(done.map((d) => d.action)).not.toContain(paid.id);
    expect((await get(r, reply.id)).allowedBy.by).toBe("awaiting");
    expect((await get(r, paid.id)).allowedBy.by).toBe("awaiting");
  });
  it("lets a piece whose latest time passes first expire", async () => {
    const r = await peopleRig();
    await verdict(r, "not-regulated");
    const a = await storePost(r, 5, { ...held, dueAt:
      "2026-12-06T12:00:00Z", notAfter: "2026-12-06T20:00:00Z" });
    await r.queue.list({ session: r.owner, client: r.client });
    const q: any = await r.queue.list({ session: r.owner });
    expect(q.entries[0].prepared.silence).toMatchObject({ releases: false,
      why: "lapsed" });
    hours(r, "2026-12-08T10:00:00.000Z");
    expect(await sweep(r)).toEqual([]);
    expect((await get(r, a.id)).allowedBy.by).toBe("awaiting");
  });
});
