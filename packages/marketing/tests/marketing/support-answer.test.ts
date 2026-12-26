// LEDGER 4rm, 4qp: open support entries are given to their seat, who
// drafts a reply for the outbox; a seat that cannot settle it passes it
// up; the last seat sends the owner what only the owner may decide, with
// the honest line to the client. No person in the loop.
import { tryCounter } from "./try-counter-kit";
import { describe, expect, it } from "vitest";
import {
  marketingAnswerSupport, marketingFileSupport, marketingManagementLine,
  marketingMemoryStore,
  type MarketingSupportDrafter,
} from "../../src/marketing";
import { confirmed } from "./support-confirm-kit";

const world = async (topic: "payment" | "delivery" = "delivery") => {
  const store = marketingMemoryStore();
  const env = { limit: tryCounter(), store, fallbackClient: "operator-own",
    now: () => "2026-12-20T09:00:00.000Z" };
  await store.create("operator-own", "client-number", { client:
    "operator-own", n: 1, owner: "operator-own", at: env.now() });
  const r = await marketingFileSupport(env, { client: null, topic,
    visitor: "v-1", email: "visitor@placeholder.example",
      message: "Where is my file?",
    lang: "en" });
  return { env, store, id: r.ok ? r.entry.id : "" };
};
const settles: MarketingSupportDrafter = async () => ({ ok: true,
  en: "Your file is on its way.", ar: "ملفك في الطريق إليك.",
  settled: true });
const never: MarketingSupportDrafter = async () => ({ ok: true,
  en: "x", ar: "y", settled: false });
const out = async (w: Awaited<ReturnType<typeof world>>) => {
  const m = await w.store.list("operator-own", "client-message");
  return m.ok ? m.records.map((x) => x.record) : [];
};

describe("seats answer entries", () => {
  it("gives the entry to its seat and queues the reply to the sender",
    async () => {
      const w = await world();
      const asked: string[] = [];
      const r = await marketingAnswerSupport(w.env, async (a) => {
        asked.push(`${a.seat}:${a.round}`);
        return settles(a);
      });
      expect(r).toMatchObject({ answered: 1, failed: 0 });
      expect(asked).toEqual(["operations-manager:1"]);
      expect((await out(w)).filter((m) => m.reason === "support-reply"))
        .toEqual([]);
      await confirmed(w.env);
      const reply = (await out(w)).find((m) => m.reason === "support-reply");
      expect(reply).toMatchObject({ to: "visitor@placeholder.example",
        state: "queued", direction: "out",
        text: { en: "Your file is on its way." } });
    });
  it("answers an entry once, however often it runs", async () => {
    const w = await world();
    await marketingAnswerSupport(w.env, settles);
    await confirmed(w.env);
    const again = await marketingAnswerSupport(w.env, settles);
    expect(again).toEqual({ answered: 0, escalated: 0, held: 0, owner: 0,
      failed: 0, deferred: 0 });
    expect((await out(w)).filter((m) => m.reason === "support-reply"))
      .toHaveLength(1);
  });
  it("escalates to the seat above when the seat cannot settle it",
    async () => {
      const w = await world();
      const seen: string[] = [];
      const r = await marketingAnswerSupport(w.env, async (a) => {
        seen.push(`${a.seat}:${a.round}`);
        return a.round === 1 ? never(a) : settles(a);
      });
      expect(seen).toEqual(["operations-manager:1",
        "managing-director:2"]);
      expect(r).toMatchObject({ escalated: 1, answered: 1 });
    });
  it("sends the owner what the last seat cannot settle, with its real "
    + "draft and the honest line, never the plain line alone", async () => {
    const w = await world();
    const seen: boolean[] = [];
    const r = await marketingAnswerSupport(w.env, async (a) => {
      seen.push(a.final === true);
      return { ok: true, en: "I understand you want your money back.",
        ar: "فهمت أنك تريد استرداد مبلغك.", settled: false };
    });
    expect(r).toMatchObject({ escalated: 1, owner: 1, held: 0 });
    expect(seen).toEqual([false, true]);
    expect((await out(w)).filter((x) => x.reason === "support-reply"))
      .toEqual([]);
    await confirmed(w.env);
    const m = (await out(w)).find((x) => x.reason === "support-reply");
    expect(m?.text.en).toBe("I understand you want your money back. This "
      + "needs a decision from MubinFlow's management; you will hear back "
      + "within 2 working days.");
    expect(m?.text.ar).toContain("فهمت أنك تريد استرداد مبلغك.");
    expect(m?.text.ar).toContain("إدارة MubinFlow");
    expect(m?.text.ar).toContain("خلال يومَي عمل");
    expect(m?.text.en).not.toContain("looking into");
    const od = await w.store.list("operator-own", "owner-decision");
    expect(od.ok && od.records[0]?.record).toMatchObject({
      id: `od-${w.id}`, entry: w.id, topic: "delivery", promisedDays: 2,
      state: "open", message: "Where is my file?" });
  });
  it("the final seat has no one above: a refund goes to the owner at "
    + "once", async () => {
    const w = await world("payment");
    const r = await marketingAnswerSupport({ ...w.env, ownerDays: 3 },
      never);
    expect(r).toMatchObject({ escalated: 0, owner: 1, held: 0 });
    await confirmed(w.env);
    const m = (await out(w)).find((x) => x.reason === "support-reply");
    expect(m?.text.en).toContain("within 3 working days");
    const od = await w.store.list("operator-own", "owner-decision");
    expect(od.ok && od.records[0]?.record.promisedDays).toBe(3);
  });
  it("a seat that settles it files nothing for the owner", async () => {
    const w = await world("payment");
    await marketingAnswerSupport(w.env, settles);
    const od = await w.store.list("operator-own", "owner-decision");
    expect(od.ok && od.records).toEqual([]);
  });
  it("leaves the entry open when the drafter fails, and retries",
    async () => {
      const w = await world();
      const bad = await marketingAnswerSupport(w.env, async () =>
        ({ ok: false, message: "down" }));
      expect(bad.deferred).toBe(1);
      expect((await out(w)).some((m) => m.reason === "support-reply"))
        .toBe(false);
      // not at every pass: at the clock's next time, ten minutes on
      expect((await marketingAnswerSupport(w.env, settles)).answered)
        .toBe(0);
      const at = Date.parse(w.env.now()) + 11 * 60_000;
      w.env.now = () => new Date(at).toISOString();
      const good = await marketingAnswerSupport(w.env, settles);
      expect(good.answered).toBe(1);
    });

  describe("a reply refused over its cap", () => {
    const capped: MarketingSupportDrafter = async () => ({ ok: false,
      message: "seat spend refused", code: "over-cap" });
    const later = (w: Awaited<ReturnType<typeof world>>, ms: number) => {
      let t = Date.parse("2026-12-20T09:00:00.000Z");
      return { store: w.store, now: () => new Date(t += ms).toISOString() };
    };
    it("waits, tells the operations queue once, and is not retried each "
      + "tick", async () => {
      const w = await world();
      const told: string[] = [];
      const notify = { put: async (_c: string, i: { refersTo: string[];
        idempotencyKey?: string }) => { told.push(i.idempotencyKey ?? "");
        return { ok: true as const, duplicate: false, item: {} as never }; },
      } as never;
      let calls = 0;
      const draft: MarketingSupportDrafter = async (a) => {
        calls += 1; return capped(a);
      };
      const clock = { t: Date.parse("2026-12-20T09:00:00.000Z") };
      const env = { store: w.store, notify,
        now: () => new Date(clock.t).toISOString() };
      expect((await marketingAnswerSupport(env, draft)).deferred).toBe(1);
      clock.t += 10 * 60_000;
      expect((await marketingAnswerSupport(env, draft)).deferred).toBe(0);
      expect(calls).toBe(1);
      clock.t += 2 * 3_600_000;
      expect((await marketingAnswerSupport(env, draft)).deferred).toBe(1);
      expect(told).toEqual([`support-capped-${w.id}`]);
      const r = await w.store.list("operator-own", "support-reply");
      expect(r.ok && r.records.map((x) => [x.record.id.split("/")[1],
        x.record.outcome])).toEqual([["c1", "deferred"],
        ["c2", "deferred"]]);
    });
    it("is answered once the cost fits, as round one", async () => {
      const w = await world();
      const e = later(w, 3_600_000 * 3);
      await marketingAnswerSupport(e, capped);
      const r = await marketingAnswerSupport(e, settles);
      expect(r.answered).toBe(1);
    });
    it("goes to the owner with the honest line after the last wait",
      async () => {
      const w = await world();
      const e = later(w, 3_600_000 * 30);
      let owner = 0, deferred = 0;
      for (let i = 0; i < 7; i += 1) {
        const r = await marketingAnswerSupport(e, capped);
        owner += r.owner; deferred += r.deferred;
      }
      expect([deferred, owner]).toEqual([4, 1]);
      const m = (await out(w)).find((x) => x.reason === "support-reply");
      expect(m?.text.en).toBe("This needs a decision from MubinFlow's "
        + "management; you will hear back within 2 working days.");
    });
  });
});

describe("the line about management", () => {
  it("counts the days right in both languages", () => {
    // The gated lines may carry invisible direction marks (U+200F).
    const at = (n: number) => { const l = marketingManagementLine(n);
      return { en: l.en, ar: l.ar.replace(/\u200f/g, "") }; };
    expect(at(1).en).toContain("within 1 working day.");
    expect(at(1).ar).toContain("خلال يوم عمل واحد.");
    expect(at(2).ar).toContain("خلال يومَي عمل");
    expect(at(3).ar).toContain("خلال 3 أيام عمل.");
    expect(at(12).ar).toContain("خلال 12 يوم عمل.");
    expect(at(5).en).toContain("within 5 working days.");
  });
});
