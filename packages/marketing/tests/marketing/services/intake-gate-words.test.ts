// A client's words are never refused or lost: sent as their approval
// lands, they are written, and an unpaid chat opens again.
import { describe, expect, it } from "vitest";
import { marketingAsks } from "../../../src/marketing";
import { CLIENT } from "./intake-chat-kit";
import { gateChat, ready, talk } from "./intake-gate-kit";

const STOP = "STOP, our licence is cancelled";
const holder = async () => {
  const c = await gateChat();
  await c.say("All of it. Licence DED 4432.",
    ready({ licence: "DED 4432" }));
  const text = async () => (await c.record()).turns
    .map((t) => t.text).join("\n");
  /** Approve lands just before the next write of the chat. */
  const approveFirst = (paid = false) => {
    const write = c.store.transaction.bind(c.store);
    c.store.transaction = (async (...a: Parameters<typeof write>) => {
      c.store.transaction = write;
      expect((await c.h.chat.approve(CLIENT)).ok).toBe(true);
      if (paid) await pay(c);
      return write(...a);
    }) as never;
  };
  return { ...c, text, approveFirst };
};

async function pay(c: Awaited<ReturnType<typeof gateChat>>) {
  const id = (await c.record()).order;
  const had = await c.store.get(CLIENT, "signup-order", id);
  if (!had.ok) throw new Error(had.message);
  await c.store.replace(CLIENT, "signup-order",
    { ...had.record, state: "paid" as const }, had.version);
}

describe("words sent as the approval lands", () => {
  it("are written, and the unpaid chat opens again", async () => {
    const c = await holder();
    c.approveFirst();
    const r = await c.say(STOP, talk("Noted."), true);
    expect(r.ok).toBe(true);
    expect(await c.text()).toContain(STOP);
    expect((await c.record()).confirmedAt).toBeUndefined();
    expect((await c.door()).length).toBeGreaterThan(0);
  });

  it("after payment are kept, and go to our team", async () => {
    const c = await holder();
    await c.store.create(CLIENT, "signup-order", { id: "o-1",
      client: CLIENT, period: { start: "2026-12-01", end: "2026-12-31",
        days: 31 }, lines: [{ kind: "service", description: "Site",
        quantity: 1, unitFils: 100, netFils: 100 }], netFils: 100,
      grossFils: 100, state: "awaiting-payment", notices: [],
      createdAt: "2026-12-01T08:00:00.000Z" } as never);
    c.approveFirst(true);
    const r = await c.say(STOP, talk("Noted."), true);
    expect(r.ok).toBe(true);
    expect(await c.text()).toContain(STOP);
    expect(await c.door()).toEqual([]);
    const rows = (await marketingAsks(c.store, CLIENT))
      .filter((a) => a.words.includes("wrote after paying"));
    expect(rows).toHaveLength(1);
  });
});
