// The closing read before payment: the Account Manager reads every line
// with the client's own words, and a half answer keeps the door shut.
import { describe, expect, it } from "vitest";
import {
  MARKETING_INTAKE_SERVICES, marketingChatKey,
} from "@payroll/contract";
import {
  marketingListMissing, marketingReadApply, marketingReadLines,
} from "../../../src/marketing";
import {
  BRAND_NONE, BRIEF, chatRig, GUARD, inFull, NEW_FLOOR, READBACK, YES,
} from "./intake-chat-kit";
import { rig } from "./kit.js";
import { giveList, SHAPED } from "./list-kit";

const stored = async (service: never) => {
  const { host } = await rig();
  const store = host.ports.store;
  await giveList(store, "client-read", "o-1", service);
  const key = marketingChatKey("client-read", service);
  const r = await store.get("client-read", "intake-chat", key);
  if (!r.ok) throw new Error("no list");
  return { store, r };
};

describe.each(MARKETING_INTAKE_SERVICES)("%s", (service) => {
  it("sends each line with what it must hold and the words", async () => {
    const { r } = await stored(service as never);
    const st = { ...r.record, turns: [{ from: "client" as const,
      text: "I said it all here", at: r.record.startedAt }] };
    const lines = marketingReadLines(st);
    expect(lines.length).toBeGreaterThan(5);
    for (const l of lines) {
      expect(l.holds, l.field).not.toBe("");
      expect(l.said, l.field).toEqual(["I said it all here"]);
      expect(l.saved, l.field).toBe(SHAPED[l.field]
        ?? "Said by the client");
    }
  });

  it("a half answer keeps the door shut and names the part", async () => {
    const { store, r } = await stored(service as never);
    const half = marketingReadLines(r.record)[0]!.field;
    const verdict = marketingReadLines(r.record).map((l) =>
      l.field === half ? { field: l.field, whole: false,
        missing: "the price of each" } : { field: l.field, whole: true });
    const got = marketingReadApply(r.record, verdict);
    if ("error" in got) throw new Error(got.error);
    expect(got.short).toEqual([`${half}: missing the price of each `
      + `(you had saved: ${SHAPED[half] ?? "Said by the client"})`]);
    expect(got.state.floor[half]).toBeUndefined();
    await store.replace("client-read", "intake-chat", got.state, r.version);
    expect(await marketingListMissing(store, "client-read",
      service as never)).not.toEqual([]);
  });

  it("all whole opens it, and only a changed line is read again",
    async () => {
      const { store, r } = await stored(service as never);
      const lines = marketingReadLines(r.record);
      const got = marketingReadApply(r.record,
        lines.map((l) => ({ field: l.field, whole: true })));
      if ("error" in got) throw new Error(got.error);
      expect(got.short).toEqual([]);
      expect(await marketingListMissing(store, "client-read",
        service as never)).toEqual([]);
      const read = { ...got.state, review: { whole: got.whole } } as never;
      expect(marketingReadLines(read)).toEqual([]);
      const one = lines[0]!.field;
      const changed = { ...got.state, review: { whole: got.whole },
        floor: { ...got.state.floor, [one]: { value: "new words",
          at: r.record.startedAt, said: "0" } } } as never;
      expect(marketingReadLines(changed).map((l) => l.field))
        .toEqual([one]);
    });

  it("a line left unanswered is no answer at all", async () => {
    const { r } = await stored(service as never);
    const got = marketingReadApply(r.record,
      marketingReadLines(r.record).slice(1)
        .map((l) => ({ field: l.field, whole: true })));
    expect(got).toEqual({ error: expect.stringMatching(
      /did not answer every line/) });
  });
});

describe("in the chat", () => {
  const ready = { say: `Shall I send this? ${READBACK}`, floor: NEW_FLOOR,
    brief: BRIEF, brandSource: BRAND_NONE, ...GUARD, ready: true };
  const halfOffer = { ...YES, lines: NEW_FLOOR.map((f) => f.field === "offer"
    ? { field: f.field, whole: false, missing: "the prices" }
    : { field: f.field, whole: true }) };

  it("reopens the half line, asks for it, and reads it again", async () => {
    const again = { ...ready, floor: [{ field: "offer",
      value: inFull("website", "offer", "Cakes from AED 90") }] };
    const h = await chatRig([() => ({ say: "What does the business do?" }),
      () => ready,
      () => ({ say: "What are your prices?" }), () => again],
    [halfOffer, YES]);
    await h.chat.start({ client: "demo-bakery", order: "o-1",
      service: "website" });
    const a = await h.chat.reply("demo-bakery", "Here is all of it.");
    expect(a.ok && a.state.ready).toBe(false);
    expect(a.ok && a.state.floor["offer"]).toBeUndefined();
    expect(h.seen.map((x) => x.notice).join(" "))
      .toMatch(/offer: missing the prices/);
    const b = await h.chat.reply("demo-bakery", "Cakes from AED 90.");
    expect(b.ok && b.state.ready).toBe(true);
    expect(h.reviews.at(-1)!.lines!.map((l) => l.field)).toEqual(["offer"]);
    // the client's words went whole to the reader
    expect(h.reviews.at(-1)!.lines![0]!.said.join(" "))
      .toContain("Cakes from AED 90.");
  });
});
