// A support talk ruled against leads to one new reply, read and then
// sent. An unsent reply keeps one open alarm.
import { describe, expect, it } from "vitest";
import {
  marketingTalkConfirm,
  marketingTalkRaise, marketingTalkRead, marketingTalkRule,
  type MarketingTalk, type MarketingTalkMove,
} from "@payroll/engine/marketing";
import {
  marketingAnswerSupport, marketingFileSupport, marketingMemoryStore,
  type MarketingSupportAsk, type MarketingSupportDrafter,
} from "../../src/marketing";
import { marketingAnswerAlarm } from
  "../../src/marketing/services/figures-learning";
import { marketingTalkFollow } from "../../src/marketing/services/talks";
import { tryCounter } from "./try-counter-kit";

const C = "operator-own";
const AT = "2026-12-20T09:00:00.000Z";
const FIRST = "We have sent it again.";

async function world() {
  const store = marketingMemoryStore();
  const env = { limit: tryCounter(), store, fallbackClient: C,
    now: () => AT };
  await store.create(C, "client-number",
    { client: C, n: 1, owner: C, at: AT });
  await marketingFileSupport(env, { client: null, topic: "delivery",
    visitor: "v-1", email: "visitor@placeholder.example",
    message: "Where is my file?", lang: "en" });
  const asked: MarketingSupportAsk[] = [];
  let says = FIRST;
  const draft: MarketingSupportDrafter = async (a) => {
    asked.push(a);
    return a.round === 1
      ? { ok: true, en: "Let me ask.", ar: "سأسأل.", settled: false }
      : { ok: true, en: says, ar: "أرسلناه.", settled: true };
  };
  const pass = () => marketingAnswerSupport(env, draft);
  const talk = async () => {
    const l = await store.list(C, "consult", (c) => c.channel === "support");
    if (!l.ok) throw new Error(l.message);
    return l.records[0]!;
  };
  const move = async (f: (t: MarketingTalk) => MarketingTalkMove) => {
    const got = await talk();
    const m = f(got.record);
    if (!m.ok) throw new Error(m.why);
    await store.replace(C, "consult", m.talk, got.version);
  };
  const sent = async () => {
    const m = await store.list(C, "client-message");
    return m.ok ? m.records.map((x) => x.record)
      .filter((x) => x.reason === "support-reply")
      .map((x) => x.text.en) : [];
  };
  const alarms = async () => {
    const l = await store.list(C, "alarm", (a) => a.kind === "talk-held"
      && a.answer === undefined && a.closedAt === undefined);
    return l.ok ? l.records.map((x) => x.record) : [];
  };
  return { env, store, asked, pass, talk, move, sent, alarms,
    will: (words: string) => { says = words; } };
}

/** The manager rules the talk "does not stand"; both say they have it. */
async function ruledAgainst(w: Awaited<ReturnType<typeof world>>) {
  const got = await w.talk();
  await w.store.transaction(C, async (tx) => {
    const up = marketingTalkRaise(got.record);
    if (!up.ok) throw new Error(up.why);
    let m = marketingTalkRule(up.talk, up.talk.ruler!,
      "Say when it is sent.", AT, false);
    for (const who of [up.talk.asker, up.talk.to]) {
      if (!m.ok) throw new Error(m.why);
      m = marketingTalkConfirm(m.talk, who, "I have the ruling.", AT);
    }
    if (!m.ok) throw new Error(m.why);
    await marketingTalkFollow(tx, m.talk, got.version,
      { now: AT, period: "2026-12-01-31d" });
    return { ok: true as const };
  });
}

describe("a support talk ruled against", () => {
  it("leads to one new reply, read, then sent", async () => {
    const w = await world();
    await w.pass();
    await ruledAgainst(w);
    w.will("It is sent on Monday.");
    await w.pass();
    await w.pass();
    expect(w.asked.filter((a) => a.note).length).toBe(1);
    expect(await w.sent()).toEqual([]);
    expect((await w.alarms()).length).toBe(1);
    await w.move((t) =>
      marketingTalkRead(t, t.asker, true, "That is what was ruled.", AT));
    await w.pass();
    await w.pass();
    expect(await w.sent()).toEqual(["It is sent on Monday."]);
    expect(await w.alarms()).toEqual([]);
  });
  it("keeps one open alarm while nothing can be sent", async () => {
    const w = await world();
    await w.pass();
    await ruledAgainst(w);
    w.will("");
    for (const n of [1, 2, 3, 4]) {
      await w.pass();
      expect((await w.alarms()).length, `pass ${n}`).toBe(1);
    }
    const [a] = await w.alarms();
    await marketingAnswerAlarm(w.store, C, "talk-held", a!.subject, AT,
      "account-manager", { kind: "action", words: "Say Monday." });
    w.will("It is sent on Monday.");
    await w.pass();
    expect(w.asked.at(-1)!.note).toContain("Say Monday.");
    expect((await w.alarms()).length).toBe(1);
    expect(await w.sent()).toEqual([]);
  });
});
