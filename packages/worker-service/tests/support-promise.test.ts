// A day promised to a client is kept by the clock: the team hears half
// way, the client reads one honest line when the day passes (one a matter,
// one a day, naming no new day), and one answer closes all of it.
import { describe, expect, it } from "vitest";
import {
  marketingAnswerAlarm, marketingAnswerSupport, marketingDecide,
  marketingFileSupport, marketingRaiseTicket, marketingSupportPromises,
  type MarketingSupportDrafter,
} from "@payroll/marketing/marketing";
import { tryCounter } from "../../marketing/tests/marketing/try-counter-kit";
import { addClient, open } from "./kit";

const C = "demo-bakery";
const START = "2026-12-07T09:00:00.000Z";
const WORDS = { en: "We can refund the second charge.",
  ar: "يمكننا رد المبلغ الثاني." };

async function raised(later: { settles: boolean }) {
  const p = await open();
  await addClient(p, C);
  const store = p.ports.store;
  const now = () => START;
  const t = await marketingRaiseTicket({ store, now }, C, {
    kind: "complaint", page: "/client", words: "Charged twice.",
    lang: "en" });
  if (!t.ok) throw new Error(t.message);
  const f = await marketingFileSupport({ limit: tryCounter(), store, now,
    fallbackClient: C }, { client: C, topic: "complaint", visitor: "v-1",
    lang: "en", email: "owner@placeholder.example",
    message: "Charged twice.", ticket: t.ticket.id });
  if (!f.ok) throw new Error(f.message);
  const asked: string[] = [];
  const draft: MarketingSupportDrafter = async (a) => {
    asked.push(a.seat);
    return { ok: true, ...WORDS,
      settled: later.settles && asked.length > 2 };
  };
  const pass = async (at: string) => {
    const env = { store, now: () => at };
    await marketingAnswerSupport(env, draft);
    await marketingSupportPromises(env, draft);
  };
  const days = async (from: number, to: number) => {
    for (let d = from; d <= to; d += 1) {
      const day = new Date(Date.UTC(2026, 11, d)).toISOString().slice(0, 10);
      await pass(`${day}T10:00:00.000Z`);
      await pass(`${day}T18:00:00.000Z`);
    }
  };
  const id = f.entry.id;
  const list = async <K extends "client-message" | "alarm">(k: K) => {
    const r = await store.list(C, k);
    if (!r.ok) throw new Error(r.message);
    return r.records.map((x) => x.record);
  };
  const lines = async () => (await list("client-message"))
    .filter((m) => m.id.startsWith(`msg-wait-${id}`));
  const row = async (name: string) => (await list("alarm"))
    .find((a) => a.subject === `support ${name} ${id}`);
  const closed = async () => {
    const e = await store.get(C, "support-entry", id);
    const k = await store.get(C, "help-ticket", t.ticket.id);
    return [e.ok && e.record.state, k.ok && k.record.state];
  };
  // a second message of the same client, filed the same moment
  const again = async () => {
    const two = await marketingFileSupport({ limit: tryCounter(), store, now,
      fallbackClient: C }, { client: C, topic: "complaint", visitor: "v-2",
      lang: "en", email: "owner@placeholder.example",
      message: "And the invoice is wrong." });
    if (!two.ok) throw new Error(two.message);
    return two.entry.id;
  };
  const all = async () => (await list("client-message"))
    .filter((m) => m.id.startsWith("msg-wait-"));
  return { store, id, days, lines, row, closed, list, asked, again, all };
}

describe("a promised day is kept by a clock", () => {
  it("six days: the team half way, the client one line in all", async () => {
    const r = await raised({ settles: false });
    await r.days(7, 7);
    expect(await r.row("wait")).toBeUndefined();
    await r.days(8, 8);
    expect(await r.row("wait")).toMatchObject({
      toldUp: [{ to: "operations-manager" }] });
    expect(await r.lines()).toHaveLength(0);
    await r.days(9, 12);
    // two working days from Monday is Wednesday; the line goes Thursday
    expect(await r.row("person")).toBeDefined();
    expect((await r.lines()).map((m) => m.text.en)).toEqual(["We are still "
      + "working on your message. We will write to you as soon as we have "
      + "the answer."]);
    expect(await r.closed()).toEqual(["open", "open"]);
  });

  it("thirty days: one line and no more, the team reminded", async () => {
    const r = await raised({ settles: false });
    await r.days(7, 36);
    expect((await r.lines()).map((m) => m.id)).toEqual([`msg-wait-${r.id}`]);
    const person = await r.row("person");
    expect(person?.closedAt).toBeUndefined();
    expect(person?.toldUp?.length).toBeGreaterThan(3);
  });

  it("two messages of one client: one line that day, none later",
    async () => {
      const r = await raised({ settles: false });
      const two = await r.again();
      await r.days(7, 36);
      expect((await r.all()).map((m) => m.to)).toHaveLength(1);
      expect(await r.row("person")).toBeDefined();
      expect((await r.list("alarm")).filter((a) => a.subject
        === `support person ${two}`)).toHaveLength(1);
    });

  it("answered on the desk: all closed, told once, no line after",
    async () => {
      const r = await raised({ settles: false });
      await r.days(7, 12);
      const done = await marketingDecide({ store: r.store,
        now: () => "2026-12-12T19:00:00.000Z" }, { client: C,
        decision: `od-${r.id}`, by: "owner-1", kind: "approve" });
      expect(done.ok).toBe(true);
      expect(await r.closed()).toEqual(["closed", "closed"]);
      expect((await r.row("person"))?.closedAt).toBeDefined();
      await r.days(13, 30);
      expect(await r.lines()).toHaveLength(1);
      expect((await r.list("client-message")).filter((m) => m.reason
        === "owner-answer")).toHaveLength(1);
    });

  it("answered on the row: the same, the client reads it once", async () => {
    const r = await raised({ settles: false });
    await r.days(7, 10);
    const said = await marketingAnswerAlarm(r.store, C, "talk-held",
      `support person ${r.id}`, "2026-12-10T19:00:00.000Z",
      "operations-manager", { kind: "action",
        words: `${WORDS.en}\nArabic: ${WORDS.ar}`,
        reply: { do: "own-reply" } });
    expect(said).toEqual({ ok: true });
    await r.days(11, 20);
    expect(await r.closed()).toEqual(["closed", "closed"]);
    expect((await r.list("client-message")).filter((m) => m.reason
      === "owner-answer").map((m) => m.text.en)).toEqual([WORDS.en]);
  });

  it.each(["no-answer-needed", "do-not-send"] as const)(
    "a person ends it on the row (%s): no further line, all closed",
    async (does) => {
      const r = await raised({ settles: false });
      await r.days(7, 10);
      const had = (await r.lines()).length;
      expect(await marketingAnswerAlarm(r.store, C, "talk-held",
        `support person ${r.id}`, "2026-12-10T19:00:00.000Z",
        "operations-manager", { kind: "action",
          words: "Settled by telephone.", reply: { do: does } }))
        .toEqual({ ok: true });
      await r.days(11, 30);
      expect(await r.lines()).toHaveLength(had);
      expect(await r.closed()).toEqual(["closed", "closed"]);
      expect((await r.row("wait"))?.closedAt).toBeDefined();
      expect((await r.row("person"))?.closedAt).toBeDefined();
    });

  it("the agent's later answer reaches the client once", async () => {
    const r = await raised({ settles: true });
    await r.days(7, 20);
    expect((await r.list("client-message")).filter((m) => m.id
      === `reply-${r.id}-later`)).toHaveLength(1);
    expect(await r.closed()).toEqual(["closed", "closed"]);
    expect(await r.lines()).toHaveLength(0);
  });

  it("one client's bad record stops no other's", async () => {
    const r = await raised({ settles: false });
    await r.days(7, 8);
    const store = Object.assign(Object.create(r.store), {
      operatorViewClientIds: async () => ({ ok: true,
        clients: ["broken-shop", C] }),
      list: async (c: string, col: string, of?: unknown) => {
        if (c === "broken-shop" && col === "owner-decision") {
          throw new Error("this record does not read");
        }
        return r.store.list(c as never, col as never, of as never);
      } }) as typeof r.store;
    await marketingSupportPromises({ store,
      now: () => "2026-12-11T10:00:00.000Z" }, async () => ({ ok: true,
      ...WORDS, settled: false }));
    expect(await r.lines()).toHaveLength(1);
    const rows = await r.store.list("broken-shop" as never, "alarm");
    expect(rows.ok && rows.records.map((x) => x.record.subject))
      .toEqual(["cannot-read support broken-shop"]);
  });
});
