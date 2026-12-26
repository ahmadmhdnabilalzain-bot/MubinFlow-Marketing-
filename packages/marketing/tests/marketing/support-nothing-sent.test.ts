// Every reply that may go out has its record, or it is not sent; and a
// reply ruled against that is drafted again closes nothing.
import { describe, expect, it } from "vitest";
import {
  marketingAnswerAlarm, marketingAnswerSupport,
} from "../../src/marketing";
import {
  marketingMemoryChannel, marketingSendQueued,
} from "../../src/marketing/services/client-send";
import { CLIENT } from "./services/m2a-kit";
import { answer, call, moveOf, talkOf } from "./services/talk-kit";
import { drafts, only, supportTalk } from "./services/talk-kit-s";
import { confirmed } from "./support-confirm-kit";

type Talk = Awaited<ReturnType<typeof supportTalk>>;

const replies = async (x: Talk) => {
  const channel = marketingMemoryChannel();
  await marketingSendQueued(x.env as never, CLIENT, channel,
    async () => null);
  return channel.sent.filter((m) => m.reason === "support-reply")
    .map((m) => m.en);
};
const open = async (x: Talk) => {
  const l = await x.r.ports.store.list(CLIENT, "alarm", (a) =>
    a.kind === "talk-held" && a.answer === undefined
    && a.closedAt === undefined);
  return l.ok ? l.records : [];
};

describe("one road out", () => {
  it("records a reply the first seat settles, and sends it", async () => {
    const x = await supportTalk(true, async () => ({ ok: true,
      en: "It is on the order page.", ar: "هو في صفحة الطلب.",
      settled: true }));
    // the seat above passes the first seat's own words
    expect(await replies(x)).toEqual([]);
    await confirmed(x.env as never, CLIENT);
    const l = await x.r.ports.store.list(CLIENT, "support-reply",
      (r) => r.passed !== undefined);
    expect(l.ok && l.records.map((r) => r.record.passed!.by))
      .toEqual([x.entry.escalatesTo]);
    expect(await replies(x)).toEqual(["It is on the order page."]);
  });
  it("sends no reply that has no record", async () => {
    const x = await supportTalk();
    await x.r.ports.store.create(CLIENT, "client-message", {
      id: "reply-loose", client: CLIENT, direction: "out",
      state: "queued", reason: "support-reply", at: x.env.now(),
      text: { en: "Unpassed.", ar: "غير معتمد." },
      to: "v@placeholder.example" });
    expect(await replies(x)).toEqual([]);
  });
});

describe("nothing sent, nothing closed", () => {
  it("keeps asking and keeps the alarm while the old words come back",
    async () => {
      const x = await supportTalk(true);
      const id = (await only(x.r, "support")).id;
      const say = async (who: string, settled: boolean, words: string) =>
        call((await moveOf(x.r, id, who)).host, "talk_close",
          { talk: id, settled, words });
      for (let i = 0; i < 8; i += 1) {
        const t = await talkOf(x.r, id);
        if (t.ruler) break;
        if (t.state === "answered") {
          await say(t.asker, false, `Not yet ${i}.`);
        } else {
          await answer(x.r, id, t.to, `Banned ${i}.\nArabic: ممنوع ${i}.`);
        }
      }
      const t = await talkOf(x.r, id);
      await call((await moveOf(x.r, id, t.ruler!)).host, "consult_answer",
        { consult: id, answer: "Do not send it.", stands: false });
      await say(t.asker, true, "I take it.");
      await say(t.to, true, "I take it.");
      const old = (await talkOf(x.r, id)).turns.filter((u) =>
        u.kind === "answer" && u.by === t.to).at(-1)!.text;
      const [en, ar] = old.split("\nArabic: ");
      const notes: string[] = [];
      let good = false;
      const writer = async (a: { note?: string | undefined }) => {
        notes.push(a.note ?? "");
        return { ok: true as const, settled: true, ...good
          ? { en: "It goes out tonight.", ar: "يرسل الليلة." }
          : { en: en!, ar: ar! } };
      };
      const pass = () => marketingAnswerSupport(x.env, writer);
      for (let n = 0; n < 5; n += 1) await pass();
      expect(await replies(x)).toEqual([]);
      expect((await talkOf(x.r, id)).acted).toBeUndefined();
      expect(notes.at(-1)).toContain("Do not send it.");
      // the drafter is shown what it is to replace
      expect(notes.at(-1)).toContain(en!);
      const [held] = await open(x);
      expect(held).toBeDefined();
      // the account manager's answer is a step, not the closing
      const asked = notes.length;
      const reply = async (words: string) => {
        const [a] = await open(x);
        const got = await marketingAnswerAlarm(x.r.ports.store, CLIENT,
          "talk-held", a!.record.subject, x.env.now(), "account-manager",
          { kind: "action", words });
        expect(got).toMatchObject({ ok: true });
      };
      await reply("Say when it goes.");
      await pass();
      await pass();
      expect(notes.length).toBeGreaterThan(asked);
      expect((await open(x)).length).toBe(1);
      expect(await replies(x)).toEqual([]);
      good = true;
      await reply("Now.");
      await pass();
      await say(t.asker, true, "Good.");
      await marketingAnswerSupport(x.env, drafts(true));
      expect(await replies(x)).toEqual(["It goes out tonight."]);
      expect(await open(x)).toEqual([]);
    });
});
