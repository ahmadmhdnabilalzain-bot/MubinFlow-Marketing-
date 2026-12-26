// No seat passes its own words to a client: every reply a seat wrote is
// read and passed by another, and a reply from before the records is
// written again, never sent as it lay.
import { describe, expect, it } from "vitest";
import {
  marketingAnswerSupport, marketingFileSupport,
  MARKETING_SUPPORT_ROUTES,
} from "../../src/marketing";
import {
  marketingMemoryChannel, marketingSendQueued,
} from "../../src/marketing/services/client-send";
import {
  marketingAnswerAlarm,
} from "../../src/marketing/services/figures-learning";
import { tryCounter } from "./try-counter-kit";
import { CLIENT, m2aRig } from "./services/m2a-kit";
import { close, talkOf } from "./services/talk-kit";
import { only } from "./services/talk-kit-s";

const NOW = () => "2026-12-06T09:00:00.000Z";
const writer = async () => ({ ok: true as const, settled: true,
  en: "It is on the order page.", ar: "هو في صفحة الطلب." });

async function filed(topic: "delivery" | "payment") {
  const r = await m2aRig();
  const env = { limit: tryCounter(), store: r.ports.store, now: NOW,
    fallbackClient: CLIENT };
  const f = await marketingFileSupport(env, { client: CLIENT, topic,
    visitor: "v-1", email: "v@placeholder.example",
    message: "Where is it?", lang: "en" });
  if (!f.ok) throw new Error(f.message);
  await r.ports.store.create(CLIENT, "client-number", { client: CLIENT,
    n: 7, owner: CLIENT, at: NOW() });
  const sent = async () => {
    const channel = marketingMemoryChannel();
    await marketingSendQueued(env as never, CLIENT, channel,
      async () => null);
    return channel.sent.filter((m) => m.reason === "support-reply")
      .map((m) => m.en);
  };
  /** The other seat passes, and the next tick releases. */
  const pass = async () => {
    const id = (await only(r, "support")).id;
    const t = await talkOf(r, id);
    await close(r, id, t.asker, true, "I pass it.");
    await marketingAnswerSupport(env, writer);
    return talkOf(r, id);
  };
  return { r, env, entry: f.entry, sent, pass };
}

describe("writer and passer", () => {
  it.each(["delivery", "payment"] as const)(
    "are two seats on a matter the first seat settles (%s)",
    async (topic) => {
      const x = await filed(topic);
      await marketingAnswerSupport(x.env, writer);
      expect(await x.sent()).toEqual([]);
      const t = await x.pass();
      expect(t.to).toBe(MARKETING_SUPPORT_ROUTES[topic].seat);
      expect(t.asker).not.toBe(t.to);
      const l = await x.r.ports.store.list(CLIENT, "support-reply",
        (y) => y.passed !== undefined);
      expect(l.ok && l.records.map((y) => y.record.passed!.by))
        .toEqual([t.asker]);
      expect(await x.sent()).toEqual(["It is on the order page."]);
    });
});

describe("a reply queued before there were records", () => {
  it("is not sent; a fresh passed one is", async () => {
    const x = await filed("delivery");
    const { id } = x.entry;
    await x.r.ports.store.create(CLIENT, "support-reply", {
      id: `${id}/r1`, entry: id, client: CLIENT, round: 1,
      seat: x.entry.seat, outcome: "answered", message: `reply-${id}-r1`,
      at: NOW() });
    await x.r.ports.store.create(CLIENT, "client-message", {
      id: `reply-${id}-r1`, client: CLIENT, direction: "out",
      state: "queued", reason: "support-reply", at: NOW(),
      text: { en: "Old words.", ar: "كلام قديم." },
      to: "v@placeholder.example" });
    expect(await x.sent()).toEqual([]);
    await marketingAnswerSupport(x.env, writer);
    await marketingAnswerSupport(x.env, writer);
    await x.pass();
    expect(await x.sent()).toEqual(["It is on the order page."]);
  });
});

/** The last seat cannot settle it: the matter goes to the owner. */
const unsettled = async () => ({ ...await writer(), settled: false });

/** The client's folder takes no new task that names no job. */
async function strictWithJob(x: Awaited<ReturnType<typeof filed>>) {
  const store = x.r.ports.store;
  const job = await store.create(CLIENT, "job", { client: CLIENT,
    number: "C-0007-J001", n: 1, kind: "website", title: "Order",
    openedBy: { kind: "system", id: "test" }, openedAt: NOW() } as never);
  const file = await store.create(CLIENT, "client-file", { client: CLIENT,
    number: "C-0007", strict: true, createdAt: NOW() } as never);
  expect(job.ok ? "" : job.message).toBe("");
  expect(file.ok ? "" : file.message).toBe("");
}

describe("a folder that takes no task without a job", () => {
  it("still opens the pass talk and files the owner's matter", async () => {
    const x = await filed("payment");
    await strictWithJob(x);
    await marketingAnswerSupport(x.env, unsettled);
    const t = await talkOf(x.r, (await only(x.r, "support")).id);
    const task = await x.r.ports.store.get(CLIENT, "task", t.askerTask);
    expect(task.ok && task.record.jobNumber).toBe("C-0007-J001");
    const od = await x.r.ports.store.get(CLIENT, "owner-decision",
      `od-${x.entry.id}`);
    expect(od.ok ? "" : od.message).toBe("");
  });
});

describe("the owner answers before the holding line is passed", () => {
  it("the line is not sent after the answer", async () => {
    const x = await filed("payment");
    await marketingAnswerSupport(x.env, unsettled);
    const said = await x.r.ports.store.create(CLIENT, "owner-answer", {
      id: `oa-${x.entry.id}`, decision: `od-${x.entry.id}`,
      entry: x.entry.id, client: CLIENT, kind: "approve",
      text: { en: "Yes.", ar: "نعم." }, by: "owner-1", at: NOW() } as never);
    expect(said.ok, said.ok ? "" : said.message).toBe(true);
    await x.pass();
    expect(await x.sent()).toEqual([]);
  });
});
describe("the owner has not answered yet", () => {
  it("the passed holding line is sent", async () => {
    const x = await filed("payment");
    await marketingAnswerSupport(x.env, unsettled);
    await x.pass();
    expect(await x.sent()).toHaveLength(1);
  });
});
describe("the owner answers after the holding line was queued", () => {
  it("the line is not sent after the answer", async () => {
    const x = await filed("payment");
    await marketingAnswerSupport(x.env, unsettled);
    await x.pass();
    const said = await x.r.ports.store.create(CLIENT, "owner-answer", {
      id: `oa-${x.entry.id}`, decision: `od-${x.entry.id}`,
      entry: x.entry.id, client: CLIENT, kind: "decline",
      text: { en: "No.", ar: "لا." }, by: "owner-1", at: NOW() } as never);
    expect(said.ok).toBe(true);
    expect(await x.sent()).toEqual([]);
  });
});

describe("a strict folder with no job at all", () => {
  it("keeps the talk on the client's record, held, and drafts once",
    async () => {
      const x = await filed("payment");
      const file = await x.r.ports.store.create(CLIENT, "client-file",
        { client: CLIENT, number: "C-0007", strict: true,
          createdAt: NOW() } as never);
      expect(file.ok).toBe(true);
      let drafts = 0;
      const seat = async () => {
        drafts += 1;
        return unsettled();
      };
      await marketingAnswerSupport(x.env, seat);
      await marketingAnswerSupport(x.env, seat);
      expect(drafts).toBe(1);
      const t = await talkOf(x.r, (await only(x.r, "support")).id);
      expect(t.state).toBe("answered");
      const od = await x.r.ports.store.get(CLIENT, "owner-decision",
        `od-${x.entry.id}`);
      expect(od.ok ? "" : od.message).toBe("");
      const a = await x.r.ports.store.list(CLIENT, "alarm",
        (y) => y.kind === "talk-held");
      expect(a.ok && a.records.length).toBeGreaterThan(0);
    });
  /** A held pass talk on a folder with no job, and its alarm answers. */
  async function heldNoJob() {
    const x = await filed("delivery");
    const store = x.r.ports.store;
    await store.create(CLIENT, "client-file", { client: CLIENT,
      number: "C-0007", strict: true, createdAt: NOW() } as never);
    const tick = async () => {
      await marketingAnswerSupport(x.env, writer);
      await marketingAnswerSupport(x.env, writer);
    };
    const open = async () => {
      const a = await store.list(CLIENT, "alarm",
        (y) => y.kind === "talk-held" && y.answer === undefined
          && y.closedAt === undefined);
      return a.ok ? a.records.map((y) => y.record) : [];
    };
    const answer = async (words: string) => {
      const [alarm] = await open();
      expect(await marketingAnswerAlarm(store, CLIENT, "talk-held",
        alarm!.subject, NOW(), "account-manager",
        { kind: "action", words })).toEqual({ ok: true });
      await tick();
    };
    await tick();
    expect(await x.sent()).toEqual([]);
    return { ...x, answer, open, tick };
  }
  it.each(["Send it.", "Yes, please send the reply.", "أرسلها",
    "It is in your account.\nArabic: هو في حسابك."])(
    "goes to the client's own chat on the account manager's %j",
    async (words) => {
      const x = await heldNoJob();
      await x.answer(words);
      expect(await x.sent()).toEqual([words.includes("Arabic:")
        ? "It is in your account." : "It is on the order page."]);
      const t = await talkOf(x.r, (await only(x.r, "support")).id);
      expect(t.state).toBe("confirmed");
    });
  it.each(["Do not send.", "Do not send it", "No.", "Hold on.",
    "I am not sure yet.", "Send me the order first.", "Send it tomorrow?",
    "لا ترسلها", "Do not send it.\nArabic: لا ترسلها."])(
    "sends nothing and stays held on %j, until told to send",
    async (words) => {
      const x = await heldNoJob();
      await x.answer(words);
      await x.tick();
      expect(await x.sent()).toEqual([]);
      const t = await talkOf(x.r, (await only(x.r, "support")).id);
      expect(t.state).not.toBe("confirmed");
      expect(await x.open()).toHaveLength(1);
      await x.answer("Send it.");
      expect(await x.sent()).toEqual(["It is on the order page."]);
    });
});
