// A client who asks to stop (owner's order, task 4): the words reach the
// account manager as one row, whole; the client is told they arrived;
// nothing is cancelled, refunded or stopped by itself.
import { beforeEach, describe, expect, it, vi } from "vitest";
import { memoryRecords } from "@payroll/marketing-worker-service";

const world = vi.hoisted(() => ({ records: null as never,
  posted: [] as string[] }));
vi.mock("../src/server/host", () => ({ kit: async () => ({
  records: world.records, ports: { store: { get: async () =>
    ({ ok: false }) }, notify: { put: async () => ({ ok: true }) } } }) }));
vi.mock("../src/server/chat", () => ({ chatReady: async () => true,
  viewChat: async () => ({ status: "open" }) }));
vi.mock("../src/server/chat-desk-host", () => ({ desk: async () => ({
  post: async (_c: string, _t: string, m: { text: string }) => {
    world.posted.push(m.text);
  }, run: async () => {} }) }));
vi.mock("../src/server/data/common", () => ({ seatFor: async () =>
  ({ ok: true, value: { ports: { store: {} } } }) }));

import { chatDesk } from "../src/server/chat-desk";
import { turnSaying } from "../../../tools/lib/turn-stop.mjs";
import { postTalk } from "../src/server/chat-desk-post";
import { asksToStop, passStops } from "../src/server/stop-request";

const seat = { session: "s", client: "cafe", reader: "client" as const,
  signer: { userId: "u1", name: "Sara", role: "client-owner" as const } };
const rows = async (area: string) => (await (world.records as ReturnType<
  typeof memoryRecords>).list<Record<string, unknown>>(area))
  .map((x) => x.value);
const say = (id: string, text: string) =>
  postTalk(seat as never, "website", { id, text });

beforeEach(() => {
  world.records = memoryRecords() as never;
  world.posted = [];
});

const LONG = "Please cancel our service. " + "We are closing. ".repeat(300);

describe("a client who asks to stop", () => {
  it("is one row for the account manager, the words whole", async () => {
    expect(await say("m1", LONG)).toEqual({ ok: true });
    await say("m1", LONG);
    expect(await rows("senior-queue")).toMatchObject([{ client: "cafe",
      seat: "account-manager", kind: "client-asks-to-stop",
      status: "open", reasons: [LONG.trim()] }]);
  });

  it("is still told where the first message failed", async () => {
    const records = world.records as ReturnType<typeof memoryRecords>;
    const put = records.put.bind(records);
    const failing = vi.spyOn(records, "put").mockImplementation(
      async (area, key, value) => {
        if (area !== "client-message") return put(area, key, value);
        failing.mockImplementation(put);
        throw new Error("the mail store is away");
      });
    await say("m4", "please stop the ads").catch(() => undefined);
    await say("m4", "please stop the ads");
    expect(await rows("client-message")).toHaveLength(1);
    expect(await rows("senior-queue")).toHaveLength(1);
  });

  it("is told the message arrived, and nothing else is done", async () => {
    await say("m2", "I want to stop. Do not post anything more.");
    expect(await rows("client-message")).toMatchObject([{ client: "cafe",
      en: "We have your message and will reply by e-mail." }]);
    // the chat keeps the words as ever; no order or payment is touched
    expect(world.posted).toHaveLength(1);
    for (const area of ["social-acts", "gave-up-told", "triage"]) {
      expect(await rows(area)).toEqual([]);
    }
  });

  it.each(["I would like to cancel my subscription",
    "please stop the ads", "Can you stop working on our website?",
    "أريد إلغاء الاشتراك", "أبي أوقف الخدمة", "وقفوا الإعلانات لو سمحتوا",
  ])("recognises: %s", (t) => expect(asksToStop(t)).toBe(true));

  it.each(["Please don't stop, we love it", "Add our bus stop to the map",
    "Our offer ends on Friday", "Can you cancel the red colour?",
    "أضف موقف السيارات إلى الخريطة",
  ])("leaves alone: %s", (t) => expect(asksToStop(t)).toBe(false));

  it("files nothing for ordinary words", async () => {
    await say("m3", "The logo looks great, thank you");
    expect(await rows("senior-queue")).toEqual([]);
  });
});

// the talk itself is what is owed from: nothing is held in memory
describe("a stop request with no row yet", () => {
  const desk = () => {
    const calls: string[] = [];
    const talk = memoryRecords();
    // the record holds each turn, as the chat's own does
    const turns: { from: string; text: string; ids?: unknown }[] = [];
    const answer = async () => ({ ok: true });
    const d = chatDesk({ records: talk, id: "w1", now: () => 1_000_000,
      engine: { turns: async () => [...turns], start: answer,
        upload: answer,
        reply: async (_c: string, _s: string, text: string) => {
          calls.push(text);
          turns.push({ from: "client", text, ids: turnSaying() },
            { from: "agent", text: "Noted." });
          return answer();
        }, resume: answer } as never,
      judge: async () => ({ check: false, more: false }),
      team: async () => {}, stops: passStops });
    const post = async (id: string, text: string) => {
      await d.post("cafe", "website", { id, text });
      await d.run("cafe", "website");
    };
    return { post, calls };
  };
  const WORDS = "Please cancel our service.";

  it("gets it when a turn starts, after a restart too", async () => {
    // the process died after keeping the words and before the row
    const { post } = desk();
    await post("m9", WORDS);
    expect(await rows("senior-queue")).toMatchObject([{ client: "cafe",
      reasons: [WORDS] }]);
    await post("m10", "Are you there?");
    expect(await rows("senior-queue")).toHaveLength(1);
  });

  it("is logged where it cannot be filed, the turn still runs",
    async () => {
      const logged = vi.spyOn(console, "error")
        .mockImplementation(() => {});
      const held = world.records;
      world.records = undefined as never;
      const d = desk();
      await d.post("m9", WORDS);
      expect(d.calls).toContain(WORDS);
      expect(logged.mock.calls.join(" ")).toContain("m9");
      expect(await say("m9", WORDS)).toEqual({ ok: true });
      world.records = held;
      await d.post("m10", "Are you there?");
      expect(await rows("senior-queue")).toMatchObject([
        { reasons: [WORDS] }]);
      logged.mockRestore();
    });
});
