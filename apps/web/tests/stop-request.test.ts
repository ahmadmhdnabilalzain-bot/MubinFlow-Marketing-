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

import { postTalk } from "../src/server/chat-desk-post";
import { asksToStop } from "../src/server/stop-request";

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
