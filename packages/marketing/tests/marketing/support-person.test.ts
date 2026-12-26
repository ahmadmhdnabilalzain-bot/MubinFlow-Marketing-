// A held pass talk on a folder with no job: nothing reaches the client
// without an express, declared answer on the alarm; no words are read as
// a yes. The record names only who really passed it.
import { describe, expect, it } from "vitest";
import type { MarketingAlarm } from "@payroll/contract";
import { marketingAnswerSupport, marketingFileSupport } from
  "../../src/marketing";
import {
  marketingMemoryChannel, marketingSendQueued,
} from "../../src/marketing/services/client-send";
import { marketingAnswerAlarm } from
  "../../src/marketing/services/figures-learning";
import { tryCounter } from "./try-counter-kit";
import { CLIENT, m2aRig } from "./services/m2a-kit";
import { talkOf } from "./services/talk-kit";
import { only } from "./services/talk-kit-s";

const NOW = () => "2026-12-06T09:00:00.000Z";
const DRAFT = "Your refund of AED 900 is approved.";
const OWN = "It is in your account.\nArabic: هو في حسابك.";
type Reply = NonNullable<NonNullable<MarketingAlarm["answer"]>["reply"]>;

async function held(topic: "delivery" | "complaint" = "delivery") {
  const r = await m2aRig(), store = r.ports.store;
  const env = { limit: tryCounter(), store, now: NOW,
    fallbackClient: CLIENT };
  const f = await marketingFileSupport(env, { client: CLIENT, topic,
    visitor: "v-1", email: "v@placeholder.example", lang: "en",
    message: "Where is my refund?" });
  if (!f.ok) throw new Error(f.message);
  await store.create(CLIENT, "client-number", { client: CLIENT, n: 7,
    owner: CLIENT, at: NOW() });
  await store.create(CLIENT, "client-file", { client: CLIENT,
    number: "C-0007", strict: true, createdAt: NOW() } as never);
  const notes: (string | undefined)[] = [];
  const writer = async (a: { note?: string }) => {
    notes.push(a.note);
    const en = a.note ? "We are still checking your refund." : DRAFT;
    return { ok: true as const, settled: true, en,
      ar: "نحن نتحقق من طلبك." };
  };
  const tick = async () => {
    await marketingAnswerSupport(env, writer);
    await marketingAnswerSupport(env, writer);
  };
  const open = async () => {
    const a = await store.list(CLIENT, "alarm",
      (y) => y.kind === "talk-held" && y.answer === undefined
        && y.closedAt === undefined);
    return a.ok ? a.records.map((y) => y.record) : [];
  };
  const sent = async () => {
    const channel = marketingMemoryChannel();
    await marketingSendQueued(env as never, CLIENT, channel,
      async () => null);
    return channel.sent.filter((m) => m.reason === "support-reply")
      .map((m) => m.en);
  };
  const answer = async (words: string, reply?: Reply,
    by: "account-manager" | "operations-manager" = "account-manager",
    taken = true) => {
    const [alarm] = await open();
    expect(await marketingAnswerAlarm(store, CLIENT, "talk-held",
      alarm!.subject, NOW(), by,
      { kind: "action", words, ...reply && { reply } }))
      .toMatchObject({ ok: taken });
    await tick();
  };
  const yes = async (): Promise<Reply> =>
    ({ do: "send-draft", print: (await open())[0]!.draft!.print });
  const talk = async () => talkOf(r, (await only(r, "support")).id);
  const passedBy = async () => {
    const l = await store.list(CLIENT, "support-reply",
      (y) => y.passed !== undefined);
    return l.ok ? l.records.map((y) => y.record.passed!.by) : [];
  };
  await tick();
  return { r, tick, open, sent, answer, yes, talk, passedBy, notes };
}

describe("a drafted reply held for a person", () => {
  it("is shown whole on its row, with its print", async () => {
    const x = await held();
    expect((await x.open())[0]!.draft).toMatchObject({ en: DRAFT });
    expect(await x.sent()).toEqual([]);
  });

  it.each(["No. Do NOT send this, no refund was approved.",
    "Please don't send this yet.\nArabic: لا ترسلها.", "Send it.",
    "Yes, please send the reply.", "أرسلها", "Tell them we are checking"])(
    "never leaves on words alone: %j", async (words) => {
      const x = await held();
      const [row] = await x.open();
      await x.answer(words, undefined, "account-manager", false);
      await x.tick();
      expect(await x.sent()).toEqual([]);
      expect((await x.talk()).state).not.toBe("confirmed");
      expect(await x.open()).toEqual([row]);
    });

  it("goes on the yes to that draft, passed by who said it", async () => {
    const x = await held();
    await x.answer("I read it and it is right.", await x.yes());
    expect(await x.sent()).toEqual([DRAFT]);
    expect(await x.passedBy()).toEqual(["account-manager"]);
    expect((await x.talk()).state).toBe("confirmed");
    expect(await x.open()).toEqual([]);
  });

  it("does not go on a yes to another print", async () => {
    const x = await held();
    await x.answer("I read it and it is right.",
      { do: "send-draft", print: "0".repeat(64) }, "account-manager",
      false);
    expect(await x.sent()).toEqual([]);
    expect(await x.open()).toHaveLength(1);
  });

  it("is held by a declared no, until an own reply", async () => {
    const x = await held();
    await x.answer("No refund was approved.", { do: "do-not-send" });
    await x.tick();
    expect(await x.sent()).toEqual([]);
    expect(await x.open()).toHaveLength(1);
    await x.answer(OWN, { do: "own-reply" });
    expect(await x.sent()).toEqual(["It is in your account."]);
  });

  it.each([{ do: "do-not-send" }, { do: "no-answer-needed" }] as const)(
    "ends for good on a second end, %j: no row again", async (second) => {
      const x = await held();
      await x.answer("No refund was approved.", { do: "do-not-send" });
      await x.answer("There is nothing to answer.", second);
      for (let n = 0; n < 4; n += 1) await x.tick();
      expect(await x.open()).toEqual([]);
      expect(await x.sent()).toEqual([]);
      const all = await x.r.ports.store.list(CLIENT, "alarm");
      expect(all.ok && all.records).toHaveLength(2);
      expect((await x.talk()).state).toBe("confirmed");
      const tasks = await x.r.ports.store.list(CLIENT, "task",
        (t) => t.state === "queued");
      expect(tasks.ok && tasks.records).toEqual([]);
    });

  it("takes no-answer-needed only once the draft was stopped", async () => {
    const x = await held();
    await x.answer("There is nothing to answer.",
      { do: "no-answer-needed" }, "account-manager", false);
    expect(await x.open()).toHaveLength(1);
  });

  it("is the person's own reply where they declare it", async () => {
    const x = await held();
    await x.answer(OWN, { do: "own-reply" });
    expect(await x.sent()).toEqual(["It is in your account."]);
    expect((await x.talk()).state).toBe("confirmed");
  });

  it("is written again on a change, once, and shown again", async () => {
    const x = await held();
    await x.answer("Say we are still checking.", { do: "change" });
    await x.tick();
    expect(x.notes.filter(Boolean)).toEqual(["Say we are still checking."]);
    expect(await x.sent()).toEqual([]);
    expect((await x.open())[0]!.draft!.en)
      .toBe("We are still checking your refund.");
    await x.answer("This one is right.", await x.yes());
    expect(await x.sent()).toEqual(["We are still checking your refund."]);
  });

  it("is never passed by its own writer: the row goes up", async () => {
    const x = await held("complaint");
    const [row] = await x.open();
    expect(row!.escalatedTo).toBe("operations-manager");
    await x.answer("I read it and it is right.", await x.yes(),
      "account-manager", false);
    expect(await x.sent()).toEqual([]);
    expect((await x.talk()).state).not.toBe("confirmed");
    expect(await x.open()).toHaveLength(1);
    await x.answer("I read it and it is right.", await x.yes(),
      "operations-manager");
    expect(await x.sent()).toEqual([DRAFT]);
    expect(await x.passedBy()).toEqual(["operations-manager"]);
    expect((await x.talk()).state).toBe("confirmed");
  });
});
