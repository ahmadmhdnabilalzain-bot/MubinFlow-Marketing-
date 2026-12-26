// A ruled watch talk, its chat and stand-in seats, for the watch tests.
import { expect } from "vitest";
import {
  marketingTalkConfirm, marketingTalkDue, marketingTalkOpen,
  marketingTalkRaise, marketingTalkRule, marketingTalkAnswer,
  type MarketingTalk, type MarketingTalkMove,
} from "@payroll/engine/marketing";
import {
  marketingMemoryStore, marketingWatchAfter, type MarketingWatchAfter,
} from "../../src/marketing";

export const C = "operator-own";
export const AT = "2026-12-20T09:00:00.000Z";
export const SAFE = "A person on our team has your request now.";
export const BAD = "It is AED 5,000.";
export const FIXED = "No price is set yet; you will see it in writing first.";
export const PLAIN = "There is no price yet. You see it before you pay.";
export const AR = "لم يحدد السعر بعد، وسترونه مكتوباً أولاً.";
export const both = (en: string) => `${en}\nArabic: ${AR}`;

export const talkOf = (): MarketingTalk => {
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

export const turn = (from: "client" | "agent", text: string) =>
  ({ from, text, at: AT });

export async function world(o: { passes: (reply: string) => boolean;
  writes?: string; says?: string; after?: ReturnType<typeof turn>[];
  first?: string }) {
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
  const asked: string[] = [], old: string[][] = [];
  let written = 0;
  const ports: MarketingWatchAfter = {
    watch: async (i) => {
      read.push({ reply: i.reply, ruled: i.ruled });
      const ok = o.passes(i.reply);
      return { ok, lost: false, reason: ok ? "" : "not what was ruled",
        words: o.says ?? (ok
          ? "This does what was ruled." : "It does not.") };
    },
    write: async (i) => {
      written += 1;
      asked.push(i.ruled);
      old.push(i.refused);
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
  return { store, run, get, read, asked, old, written: () => written };
}
