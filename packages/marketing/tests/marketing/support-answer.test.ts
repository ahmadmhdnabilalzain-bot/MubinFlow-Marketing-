// LEDGER 4rm, 4qp: open support entries are given to their seat, who
// drafts a reply for the outbox; a seat that cannot settle it passes it
// up; the last seat holds with a plain line. No person in the loop.
import { describe, expect, it } from "vitest";
import {
  marketingAnswerSupport, marketingFileSupport, marketingMemoryStore,
  type MarketingSupportDrafter,
} from "../../src/marketing";

const world = async (topic: "payment" | "delivery" = "delivery") => {
  const store = marketingMemoryStore();
  const env = { store, fallbackClient: "operator-own",
    now: () => "2026-12-20T09:00:00.000Z" };
  await store.create("operator-own", "client-number", { client:
    "operator-own", n: 1, owner: "operator-own", at: env.now() });
  const r = await marketingFileSupport(env, { client: null, topic,
    email: "visitor@placeholder.example", message: "Where is my file?",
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
      const reply = (await out(w)).find((m) => m.reason === "support-reply");
      expect(reply).toMatchObject({ to: "visitor@placeholder.example",
        state: "queued", direction: "out",
        text: { en: "Your file is on its way." } });
    });
  it("answers an entry once, however often it runs", async () => {
    const w = await world();
    await marketingAnswerSupport(w.env, settles);
    const again = await marketingAnswerSupport(w.env, settles);
    expect(again).toEqual({ answered: 0, escalated: 0, held: 0,
      failed: 0 });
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
  it("holds with a plain line when the last seat cannot settle it",
    async () => {
      const w = await world();
      const r = await marketingAnswerSupport(w.env, never);
      expect(r).toMatchObject({ escalated: 1, held: 1 });
      const m = (await out(w)).find((x) => x.reason === "support-reply");
      expect(m?.text.en).toContain("looking into");
    });
  it("the final seat has no one above: it holds at once", async () => {
    const w = await world("payment");
    const r = await marketingAnswerSupport(w.env, never);
    expect(r).toMatchObject({ escalated: 0, held: 1 });
  });
  it("leaves the entry open when the drafter fails, and retries",
    async () => {
      const w = await world();
      const bad = await marketingAnswerSupport(w.env, async () =>
        ({ ok: false, message: "down" }));
      expect(bad.failed).toBe(1);
      expect((await out(w)).some((m) => m.reason === "support-reply"))
        .toBe(false);
      const good = await marketingAnswerSupport(w.env, settles);
      expect(good.answered).toBe(1);
    });
});
