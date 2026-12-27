// What a client is sent after a talk: only the very words the passing
// seat read and passed, in both languages, from one record, through the
// real sender. Words ruled against are never sent.
import { describe, expect, it } from "vitest";
import {
  marketingTalkAgain, marketingTalkAnswer, marketingTalkConfirm,
  marketingTalkRaise, marketingTalkRead, marketingTalkRule,
  type MarketingTalk, type MarketingTalkMove,
} from "@payroll/engine/marketing";
import {
  marketingAnswerSupport, marketingFileSupport, marketingMemoryStore,
  type MarketingSupportDrafter,
} from "../../src/marketing";
import {
  marketingMemoryChannel, marketingSendQueued,
} from "../../src/marketing/services/client-send";
import { marketingTalkFollow } from "../../src/marketing/services/talks";
import { marketingSupportDoor } from
  "../../src/marketing/services/support-words";
import { tryCounter } from "./try-counter-kit";

const C = "operator-own";
const AT = "2026-12-20T09:00:00.000Z";
const say = (en: string, ar: string) => `${en}\nArabic: ${ar}`;
const FIRST = { en: "We have sent it again.", ar: "أرسلناه مرة أخرى." };
const AGAIN = { en: "Again 3.", ar: "مرة ثالثة." };
const NEW = { en: "It was never sent. It goes Monday.",
  ar: "لم يرسل. سيرسل يوم الاثنين." };

async function world(lang: "en" | "ar", owner = false) {
  const store = marketingMemoryStore();
  const env = { limit: tryCounter(), store, fallbackClient: C,
    now: () => AT };
  await store.create(C, "client-number",
    { client: C, n: 1, owner: C, at: AT });
  await marketingFileSupport(env, { client: null, topic: "delivery",
    visitor: "v-1", email: "visitor@placeholder.example",
    message: "Where is my file?", lang });
  let next = FIRST;
  const draft: MarketingSupportDrafter = async (a) => ({ ok: true,
    ...(a.round === 1 ? AGAIN : next), settled: a.round > 1 && !owner });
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
  const channel = marketingMemoryChannel();
  const send = async () => {
    await marketingSendQueued(env as never, C, channel, async () => null);
    return channel.sent.filter((m) => m.reason === "support-reply")
      .map((m) => ({ en: m.en, ar: m.ar }));
  };
  const answer = (w: { en: string; ar: string }) => move((t) =>
    marketingTalkAnswer(t, t.to, say(w.en, w.ar), AT));
  const no = (why: string) => move((t) =>
    marketingTalkAgain(t, t.asker, why, AT));
  const yes = () => move((t) =>
    marketingTalkConfirm(t, t.asker, "Good.", AT));
  return { env, store, pass, talk, move, send, answer, no, yes,
    will: (w: typeof FIRST) => { next = w; } };
}
type World = Awaited<ReturnType<typeof world>>;

async function ruledAgainst(w: World) {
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

describe.each(["en", "ar"] as const)("a %s client is sent", (lang) => {
  it("the last words passed, both languages as read", async () => {
    const w = await world(lang);
    await w.pass();
    expect((await w.talk()).record.turns.at(-1)!.text)
      .toBe(say(FIRST.en, FIRST.ar));
    await w.no("It was never sent.");
    await w.answer(AGAIN);
    await w.yes();
    await w.pass();
    await w.pass();
    expect(await w.send()).toEqual([AGAIN]);
  });
  it("after a ruling, the new reply and never the old", async () => {
    const w = await world(lang);
    await w.pass();
    await w.no("No.");
    await w.answer(AGAIN);
    await ruledAgainst(w);
    w.will(NEW);
    await w.pass();
    expect(await w.send()).toEqual([]);
    await w.move((t) =>
      marketingTalkRead(t, t.asker, true, "That is what was ruled.", AT));
    await w.pass();
    await w.pass();
    expect(await w.send()).toEqual([NEW]);
  });
  it("nothing where the new draft is the ruled-against one", async () => {
    const w = await world(lang);
    await w.pass();
    await ruledAgainst(w);
    w.will(FIRST);
    await w.pass();
    // not filed: there is nothing for the reader to pass
    expect((await w.talk()).record.turns.some((u) =>
      u.text.includes("reply: "))).toBe(false);
    await w.pass();
    expect(await w.send()).toEqual([]);
    const a = await w.store.list(C, "alarm", (x) => x.kind === "talk-held"
      && x.answer === undefined && x.closedAt === undefined);
    expect(a.ok && a.records.length).toBe(1);
  });
});

describe("the one record", () => {
  it("is what is sent: other words are held at the sender", async () => {
    const w = await world("ar");
    await w.pass();
    await w.yes();
    await w.pass();
    const list = w.store.list.bind(w.store);
    // the queued words are changed after they were passed
    w.store.list = (async (c: string, k: never, f: never) => {
      const l = await list(c, k, f);
      if (!l.ok || k !== "client-message") return l;
      return { ...l, records: l.records.map((r) => {
        const m = r.record as unknown as { text?: { en: string } };
        return !m.text ? r : { ...r,
          record: { ...m, text: { ...m.text, ar: "كلام آخر" } } };
      }) };
    }) as never;
    expect(await w.send()).toEqual([]);
    const r = await w.store.list(C, "support-reply", (x) => !!x.passed);
    expect(r.ok && r.records.map((x) => [x.record.passed!.lang,
      x.record.passed!.ar, x.record.passed!.by]))
      .toEqual([["ar", FIRST.ar, "operations-manager"]]);
  });
  it("keeps the line about management in what is read and sent",
    async () => {
      const w = await world("en", true);
      await w.pass();
      await w.no("Vague.");
      await w.move((t) => marketingTalkAnswer(t, t.to, marketingSupportDoor(
        t, say(NEW.en, NEW.ar))!, AT));
      expect((await w.talk()).record.turns.at(-1)!.text)
        .toContain("management");
      await w.yes();
      await w.pass();
      const [sent] = await w.send();
      expect(sent!.en).toMatch(/^It was never sent.*management/);
    });
  it("refuses an answer that is not a whole reply", () => {
    const t = { channel: "support", turns: [] };
    expect(marketingSupportDoor(t, "We look into it.")).toBeNull();
    expect(marketingSupportDoor(t, say("Yes.", "Yes."))).toBeNull();
    expect(marketingSupportDoor(t, say("Yes.", "نعم."))).not.toBeNull();
  });
});
