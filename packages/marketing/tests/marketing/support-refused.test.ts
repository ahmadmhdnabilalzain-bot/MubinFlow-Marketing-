// What the client is sent after a no: the last words passed, and after
// a ruling against, one new reply, read and then sent. An unsent reply
// keeps one open alarm.
import { describe, expect, it } from "vitest";
import {
  marketingTalkAgain, marketingTalkAnswer, marketingTalkConfirm,
  type MarketingTalk, type MarketingTalkMove,
} from "@payroll/engine/marketing";
import {
  marketingAnswerSupport, marketingFileSupport, marketingMemoryStore,
  type MarketingSupportAsk, type MarketingSupportDrafter,
} from "../../src/marketing";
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
  let says = FIRST, settled = true;
  const draft: MarketingSupportDrafter = async (a) => {
    asked.push(a);
    return a.round === 1
      ? { ok: true, en: "Let me ask.", ar: "سأسأل.", settled: false }
      : { ok: true, en: says, ar: "أرسلناه.", settled };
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
    will: (words: string) => { says = words; },
    cannot: () => { settled = false; } };
}

describe("the passing seat says no, then yes", () => {
  it("sends the last words passed, never the refused ones", async () => {
    const w = await world();
    await w.pass();
    await w.move((t) =>
      marketingTalkAgain(t, t.asker, "It was never sent.", AT));
    await w.move((t) =>
      marketingTalkAnswer(t, t.to, "We are sending it today.", AT));
    await w.move((t) => marketingTalkConfirm(t, t.asker, "Good.", AT));
    w.will("A drafter's other words.");
    await w.pass();
    await w.pass();
    expect(await w.sent()).toEqual(["We are sending it today."]);
  });
  it("keeps the line about management on a reply for the owner",
    async () => {
      const w = await world();
      w.cannot();
      await w.pass();
      await w.move((t) =>
        marketingTalkAgain(t, t.asker, "Too vague.", AT));
      await w.move((t) =>
        marketingTalkAnswer(t, t.to, "We are looking at it.", AT));
      await w.move((t) => marketingTalkConfirm(t, t.asker, "Good.", AT));
      await w.pass();
      const [first, ...more] = await w.sent();
      expect(more).toEqual([]);
      expect(first).toMatch(/^We are looking at it\. .*management/);
    });
});

