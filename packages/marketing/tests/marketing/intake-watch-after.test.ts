// After a manager rules against what the watch and the chat agent could
// not settle, the talk closes only on what the client was really sent,
// passed by the watcher with the ruling before it.
import { describe, expect, it } from "vitest";
import {
  marketingTalkConfirm, marketingTalkDue, marketingTalkOpen,
  marketingTalkRaise, marketingTalkRule, marketingTalkAnswer,
  type MarketingTalk, type MarketingTalkMove,
} from "@payroll/engine/marketing";
import {
  marketingMemoryStore, marketingWatchAfter, type MarketingWatchAfter,
} from "../../src/marketing";

const C = "operator-own";
const AT = "2026-12-20T09:00:00.000Z";
const SAFE = "A person on our team has your request now.";
const BAD = "It is AED 5,000.";
const FIXED = "No price is set yet; you will see it in writing first.";
const PLAIN = "There is no price yet. You see it before you pay.";
const AR = "لم يحدد السعر بعد، وسترونه مكتوباً أولاً.";
const both = (en: string) => `${en}\nArabic: ${AR}`;

const talkOf = (): MarketingTalk => {
  const ok = (m: MarketingTalkMove) => {
    if (!m.ok) throw new Error(m.why);
    return m.talk;
  };
  let t = { ...marketingTalkOpen({ id: "watch-o1-1", client: C,
    channel: "intake-watch", opener: "account-manager",
    to: "client-onboarding", question: "It states a price." }, AT),
  order: "o1" } as MarketingTalk;
  t = ok(marketingTalkAnswer(t, t.to, BAD, AT));
  t = ok(marketingTalkRaise(t));
  t = ok(marketingTalkRule(t, t.ruler!, "Say no price is set.", AT, false));
  t = ok(marketingTalkConfirm(t, t.asker, "I have the ruling.", AT));
  return ok(marketingTalkConfirm(t, t.to, "I have the ruling.", AT));
};

const turn = (from: "client" | "agent", text: string) =>
  ({ from, text, at: AT });

async function world(o: { passes: (reply: string) => boolean;
  writes?: string; after?: ReturnType<typeof turn>[]; first?: string }) {
  const store = marketingMemoryStore();
  const talk = talkOf();
  expect(marketingTalkDue(talk)).toBe(true);
  const chat = { client: C, order: "o1", service: "website",
    status: "open", scenario: null, floor: {}, brief: {}, ready: false,
    briefVersion: 0, study: null, startedAt: AT,
    uploads: [], benchmarks: [],
    safeRoad: { at: AT, reason: "a price", turn: 1, told: true },
    turns: [turn("client", o.first ?? "Is it 5,000?"), turn("agent", SAFE),
      ...o.after ?? []] };
  for (const [kind, rec] of [["consult", talk],
    ["intake-chat", chat]] as const) {
    const w = await store.create(C, kind, rec as never);
    if (!w.ok) throw new Error(w.message);
  }
  const read: { reply: string; ruled?: string | undefined }[] = [];
  const asked: string[] = [];
  let written = 0;
  const ports: MarketingWatchAfter = {
    watch: async (i) => {
      read.push({ reply: i.reply, ruled: i.ruled });
      const ok = o.passes(i.reply);
      return { ok, lost: false, reason: ok ? "" : "not what was ruled",
        words: ok ? "This does what was ruled." : "It does not." };
    },
    write: async (i) => {
      written += 1;
      asked.push(i.ruled);
      return { ar: AR, en: o.writes
        ?? (i.ruled.includes("Say it plainly.") ? PLAIN : FIXED) };
    } };
  let tick = 0;
  const run = () => marketingWatchAfter({ store, now: () =>
    new Date(Date.parse(AT) + (tick += 1) * 60_000).toISOString() }, ports);
  const get = async () => {
    const t = await store.get(C, "consult", talk.id);
    const c = await store.list(C, "intake-chat");
    const a = await store.list(C, "alarm", (x) => x.kind === "talk-held"
      && x.answer === undefined && x.closedAt === undefined);
    if (!t.ok || !c.ok || !a.ok) throw new Error("unread");
    return { talk: t.record, alarms: a.records,
      said: c.records[0]!.record.turns.map((x) => x.text),
      passed: c.records[0]!.record.safeRoad?.passed };
  };
  return { store, run, get, read, asked, written: () => written };
}

describe("a watch talk ruled against", () => {
  it("closes where the watcher passes what was sent", async () => {
    const w = await world({ passes: () => true });
    await w.run();
    const g = await w.get();
    expect(g.talk.acted).toBeDefined();
    expect(w.read).toEqual([{ reply: SAFE,
      ruled: "Say no price is set." }]);
    expect([w.written(), g.said.length]).toEqual([0, 2]);
  });
  it("else sends one more message the watcher passed", async () => {
    const w = await world({ passes: (r) => r === both(FIXED) });
    await w.run();
    await w.run();
    const g = await w.get();
    expect(g.said).toEqual(["Is it 5,000?", SAFE, FIXED]);
    expect([g.talk.acted !== undefined, g.alarms.length]).toEqual([true, 0]);
    expect(g.passed).toMatchObject({ lang: "en", en: FIXED, ar: AR,
      by: "account-manager", hash: expect.stringMatching(/^[0-9a-f]{64}$/) });
  });
  it("sends an Arabic client the Arabic line", async () => {
    const w = await world({ passes: (r) => r === both(FIXED),
      first: "هل هو 5,000؟" });
    await w.run();
    await w.run();
    const g = await w.get();
    expect(g.said.at(-1)).toBe(AR);
    expect(g.passed?.lang).toBe("ar");
  });
  it("sends nothing refused, the old words included, then holds",
    async () => {
      const w = await world({ passes: () => false, writes: BAD });
      for (let n = 0; n < 8; n += 1) await w.run();
      const g = await w.get();
      expect(g.said).toEqual(["Is it 5,000?", SAFE]);
      expect([g.talk.acted, g.alarms.length]).toEqual([undefined, 1]);
      expect(w.written()).toBeLessThanOrEqual(3);
      expect(w.read).toHaveLength(1);
    });
  it("is released by the answer to its alarm, by the same road",
    async () => {
      const w = await world({ passes: (r) => r === both(PLAIN) });
      for (let n = 0; n < 8; n += 1) await w.run();
      const held = (await w.get()).alarms[0]!;
      const stored = await w.store.get(C, "alarm",
        `talk-held/${held.record.subject}`);
      if (!stored.ok) throw new Error(stored.message);
      const r = await w.store.replace(C, "alarm", { ...stored.record, answer: {
        at: AT, by: "account-manager", kind: "action",
        words: "Say it plainly." } },
      stored.version);
      expect(r.ok ? "" : r.message).toBe("");
      await w.run();
      const g = await w.get();
      expect(w.asked.at(-1)).toContain("Say it plainly.");
      expect(g.said.at(-1)).toBe(PLAIN);
      expect(g.talk.acted).toBeDefined();
    });
  it("sends no message once the client has written since", async () => {
    const w = await world({ passes: () => false,
      after: [turn("client", "Hello?")] });
    await w.run();
    const g = await w.get();
    expect([w.written(), g.said.length, g.alarms.length]).toEqual([0, 3, 1]);
  });
});
