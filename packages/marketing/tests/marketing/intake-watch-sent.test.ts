// A person's answer on a chat row goes to that client's chat once, the
// row closes only when the answer stands there, and the client's next
// question opens a new row.
import { describe, expect, it } from "vitest";
import {
  marketingMemoryStore, marketingWatchAfter, type MarketingWatchAfter,
} from "../../src/marketing";
import { marketingAnswerAlarm } from
  "../../src/marketing/services/figures-learning";
import { marketingSafeRoadRow } from
  "../../src/marketing/services/intake-chat-watch";
import { AT, C, SAFE, turn } from "./intake-watch-after-kit";

const WORDS = "We start on Monday, and you will see it here.";
const HOUR = 3_600_000;
const ports: MarketingWatchAfter = {
  watch: async () => ({ ok: true, lost: false, reason: "", words: "ok" }),
  write: async () => null };

async function handed() {
  const store = marketingMemoryStore();
  const road = { at: AT, reason: "a price", turn: 1, told: true };
  const w = await store.create(C, "intake-chat", { client: C, order: "o1",
    service: "website", status: "open", scenario: null, floor: {},
    brief: {}, ready: false, briefVersion: 0, study: null, startedAt: AT,
    uploads: [], benchmarks: [], safeRoad: road,
    turns: [turn("client", "How much is it?"), turn("agent", SAFE)] });
  if (!w.ok) throw new Error(w.message);
  const chat = async () => {
    const l = await store.list(C, "intake-chat");
    if (!l.ok) throw new Error(l.message);
    return l.records[0]!;
  };
  await marketingSafeRoadRow(store, (await chat()).record);
  let hours = 1;
  const now = () => new Date(Date.parse(AT) + hours * HOUR).toISOString();
  const tick = () => { hours += 1;
    return marketingWatchAfter({ store, now }, ports); };
  const rows = async () => {
    const l = await store.list(C, "alarm");
    if (!l.ok) throw new Error(l.message);
    return l.records.map((x) => x.record);
  };
  const press = async (words = WORDS) => {
    const [row] = await rows();
    return marketingAnswerAlarm(store, C, "talk-held", row!.subject, now(),
      "account-manager", { kind: "action", words,
        reply: { do: "own-reply" } });
  };
  const got = async (words = WORDS) => (await chat()).record.turns
    .filter((t) => t.from === "agent" && t.text === words).length;
  return { store, chat, tick, rows, press, got, now };
}

describe("a person's answer on a chat row", () => {
  it("reaches the chat once, and the row closes", async () => {
    const x = await handed();
    expect((await x.press()).ok).toBe(true);
    expect((await x.press()).ok).toBe(false);
    expect((await x.rows())[0]!.closedAt).toBeUndefined();
    await x.tick();
    await x.tick();
    expect(await x.got()).toBe(1);
    expect((await x.rows())[0]).toMatchObject({
      closedWhy: "your answer is in the chat" });
  });

  it("two tabs at once: one is kept, one message", async () => {
    const x = await handed();
    const both = await Promise.all([x.press(), x.press("Another answer "
      + "typed in the other tab.")]);
    expect(both.filter((r) => r.ok)).toHaveLength(1);
    await x.tick();
    await x.tick();
    const n = await x.got() + await x.got("Another answer typed in the "
      + "other tab.");
    expect(n).toBe(1);
  });

  it.each([1, 2])("cut at write %i of the send, then again: once",
    async (cut) => {
      const x = await handed();
      await x.press();
      const s: any = x.store;
      const real = s.replace.bind(s);
      let n = 0;
      s.replace = async (...a: unknown[]) => {
        if (++n === cut) throw new Error("killed");
        return real(...a);
      };
      await x.tick().catch(() => undefined);
      s.replace = real;
      await x.tick();
      await x.tick();
      expect(await x.got()).toBe(1);
      expect((await x.rows())[0]!.closedAt).toBeDefined();
    });

  it("the client's next question opens the row again", async () => {
    const x = await handed();
    await x.press();
    await x.tick();
    const c = await x.chat();
    const at = x.now();
    const turns = [...c.record.turns, turn("client", "And when?"),
      turn("agent", SAFE)];
    const next = { ...c.record, turns, safeRoad: { at, reason: "a date",
      turn: turns.length - 1, told: true } };
    await x.store.replace(C, "intake-chat", next, c.version);
    expect(await marketingSafeRoadRow(x.store, next)).toBe(true);
    const [row] = await x.rows();
    expect(row!.closedAt).toBeUndefined();
    expect(row!.answer).toBeUndefined();
    await x.tick();
    expect(await x.got()).toBe(1);
  });
});

describe("an answer that says nothing", () => {
  const NOTHING = ["...", "\u2014", "?", "false", '{"error":"x"}',
    "?\nArabic: \u061F"];
  it.each(NOTHING)("%s is refused, and the row waits", async (words) => {
    const x = await handed();
    const got = await x.press(words);
    expect(got.ok).toBe(false);
    expect(!got.ok && got.why).toContain("says nothing");
    await x.tick();
    const [row] = await x.rows();
    expect(row!.closedAt).toBeUndefined();
    expect(row!.answer).toBeUndefined();
    expect((await x.press()).ok).toBe(true);
    await x.tick();
    expect(await x.got()).toBe(1);
  });

  it("already stored, it never closes the row", async () => {
    const x = await handed();
    await x.press();
    const [row] = await x.rows();
    const l = await x.store.get(C, "alarm", `talk-held/${row!.subject}`);
    if (!l.ok) throw new Error(l.message);
    await x.store.replace(C, "alarm", { ...l.record,
      answer: { ...l.record.answer!, words: "..." } }, l.version);
    await x.tick();
    expect((await x.rows())[0]!.closedAt).toBeUndefined();
  });
});

it("tells the person the client writes in Arabic", async () => {
  const x = await handed();
  const c = await x.chat();
  const turns = [turn("client", "\u0643\u0645 \u0627\u0644\u0633\u0639\u0631"),
    turn("agent", SAFE)];
  const st = { ...c.record, turns, order: "o2" };
  await marketingSafeRoadRow(x.store, st);
  const row = (await x.rows()).find((r) => r.subject.includes("o2"));
  expect(row!.figures).toContain("This client writes in Arabic.");
  expect((await x.rows()).find((r) => r.subject.includes("o1"))!.figures)
    .not.toContain("Arabic");
});
