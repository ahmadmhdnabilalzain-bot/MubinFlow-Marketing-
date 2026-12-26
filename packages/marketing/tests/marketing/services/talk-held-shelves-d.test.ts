// One door for every held talk: an unknown id is refused, a gate talk is
// released in place, and a support seat is really asked again.
import { describe, expect, it } from "vitest";
import {
  marketingTalkOpen, marketingTalkRetries, marketingTalkUnheard,
} from "@payroll/engine/marketing";
import {
  marketingAnswerAlarm, marketingAnswerSupport, marketingFileSupport,
  marketingHeldAlarm, marketingMemoryStore, marketingTalksHeldTold,
  type MarketingSupportAsk, type MarketingSupportDrafter,
} from "../../../src/marketing";
import { tryCounter } from "../try-counter-kit";
import type { MarketingTalkSubject } from
  "../../../src/marketing/services/talks-held";

const AT = "2026-12-20T09:00:00.000Z", C = "operator-own";
const WORDS = "The agent is back on; ask it again.";
const LATER = "2026-12-20T10:01:00.000Z";
type Store = ReturnType<typeof marketingMemoryStore>;
const alarms = async (s: Store) => {
  const l = await s.list(C, "alarm", () => true);
  return l.ok ? l.records.map((x) => x.record) : [];
};
const talks = async (s: Store) => {
  const l = await s.list(C, "consult", () => true);
  return l.ok ? l.records.map((x) => x.record) : [];
};
const answer = (s: Store, subject: string, at = AT) =>
  marketingAnswerAlarm(s, C, "talk-held", subject, at, "account-manager",
  { kind: "action", words: WORDS });

describe("an id no shelf knows", () => {
  it("is refused with a plain reason and records nothing", async () => {
    const s = marketingMemoryStore();
    await marketingHeldAlarm(s, C,
      "talk nowhere" as MarketingTalkSubject, "x", "held", AT);
    expect(await answer(s, "talk nowhere")).toEqual({ ok: false,
      why: "no shelf keeps this talk; nothing was recorded" });
    expect((await alarms(s))[0]!.answer).toBeUndefined();
  });
});

describe("a held gate talk", () => {
  it("is released by its id, and held again has its own alarm",
    async () => {
      const s = marketingMemoryStore();
      let t = marketingTalkOpen({ id: "gate-1", client: C,
        channel: "reader-panel", opener: "quality-reviewer",
        to: "copywriter", question: "The claim has no proof." }, AT);
      const silent = () => {
        for (let n = 0; n < 3; n += 1) {
          t = marketingTalkUnheard(t, "copywriter", AT);
        }
      };
      silent();
      expect((await s.create(C, "consult", t)).ok).toBe(true);
      await marketingTalksHeldTold(s, C, [t], "release gate", AT);
      expect((await answer(s, (await alarms(s))[0]!.subject)).ok)
        .toBe(true);
      t = (await talks(s))[0]!;
      expect(marketingTalkRetries(t)).toBe(1);
      silent();
      await marketingTalksHeldTold(s, C, [t], "release gate", AT);
      expect(new Set((await alarms(s)).map((a) => a.subject)).size).toBe(2);
    });
});

/** A support entry passed up, where the seat above drafts nothing. */
async function support() {
  const s = marketingMemoryStore();
  const env = { limit: tryCounter(), store: s, fallbackClient: C,
    now: () => AT };
  await s.create(C, "client-number", { client: C, n: 1, owner: C, at: AT });
  let minute = 0;
  env.now = () => new Date(Date.parse(AT) + minute * 60_000).toISOString();
  await marketingFileSupport(env, { client: null, topic: "delivery",
    visitor: "v-1", email: "visitor@placeholder.example",
    message: "Where is my file?", lang: "en" });
  const asked: MarketingSupportAsk[] = [];
  let speaks = false;
  const draft: MarketingSupportDrafter = async (a) => {
    asked.push(a);
    const words = a.round > 1 && !speaks ? "" : "We send it today.";
    return { ok: true, en: words, ar: words && "نرسله اليوم.",
      settled: false };
  };
  const pass = () => marketingAnswerSupport(env, draft);
  // the three asks on the clock, after which the account manager is told
  for (minute of [0, 10, 60]) await pass();
  minute = 61;
  const before = asked.length;
  return { s, pass, asked: () => asked.slice(before),
    speak: () => { speaks = true; } };
}

describe("a held support talk", () => {
  it("asks that seat once more, with the words, and is confirmed by the "
    + "opener", async () => {
    const w = await support();
    await w.pass();
    expect(w.asked()).toEqual([]);
    expect((await answer(w.s, (await alarms(w.s))[0]!.subject,
      LATER)).ok).toBe(true);
    w.speak();
    await w.pass();
    await w.pass();
    expect(w.asked().map((a) => [a.note, a.from]))
      .toEqual([[WORDS, "operations-manager"]]);
    const [t] = await talks(w.s);
    expect(t!.state).toBe("answered");
    const tasks = await w.s.list(C, "task", () => true);
    expect(tasks.ok && tasks.records.map((x) => x.record.agent))
      .toContain("operations-manager");
    expect(await alarms(w.s)).toHaveLength(1);
  });
  it("is held with a new alarm when the seat again drafts nothing",
    async () => {
      const w = await support();
      await answer(w.s, (await alarms(w.s))[0]!.subject, LATER);
      await w.pass();
      await w.pass();
      // the words ask it once; the silence is told again on a new row
      expect(w.asked()).toHaveLength(1);
      expect(await alarms(w.s)).toHaveLength(2);
    });
});
