// The closing read before payment: the Account Manager reads every line
// with the client's own words, and a half answer keeps the door shut.
import { describe, expect, it } from "vitest";
import {
  MARKETING_INTAKE_SERVICES, marketingChatKey,
} from "@payroll/contract";
import {
  marketingListMissing, marketingReadApply, marketingReadLines,
  marketingStandingPrint,
} from "../../../src/marketing";
import {
  BRAND_NONE, BRIEF, chatRig, GUARD, HELD, inFull, NEW_FLOOR, READBACK, YES,
} from "./intake-chat-kit";
import { rig } from "./kit.js";
import { valueOf, giveList, SHAPED } from "./list-kit";

const stored = async (service: never) => {
  const { host } = await rig();
  const store = host.ports.store;
  await giveList(store, "client-read", "o-1", service);
  const key = marketingChatKey("client-read", service);
  const r = await store.get("client-read", "intake-chat", key);
  if (!r.ok) throw new Error("no list");
  return { store, r };
};

const UNREAD = "your approval once more: open the chat, read your answers "
      + "and press Approve";

describe.each(MARKETING_INTAKE_SERVICES)("%s", (service) => {
  it("sends each line with what it must hold and the words", async () => {
    const { r } = await stored(service as never);
    const st = { ...r.record, review: undefined, turns: [{
      from: "client" as const, text: "I said it all here",
      at: r.record.startedAt }] };
    const lines = marketingReadLines(st);
    expect(lines.length).toBeGreaterThan(5);
    for (const l of lines) {
      expect(l.holds, l.field).not.toBe("");
      expect(l.said, l.field).toEqual(["I said it all here"]);
      expect(l.saved, l.field).toBe(valueOf(service, l.field));
    }
  });

  it("a half answer keeps the door shut and names the part", async () => {
    const { store, r } = await stored(service as never);
    const unread = { ...r.record, review: undefined };
    const half = marketingReadLines(unread)[0]!.field;
    const verdict = marketingReadLines(unread).map((l) =>
      l.field === half ? { field: l.field, whole: false,
        missing: "the price of each" } : { field: l.field, whole: true,
          proven: "yes" as const });
    const got = marketingReadApply(unread, verdict);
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
      const unread = { ...r.record, review: undefined };
      const lines = marketingReadLines(unread);
      const got = marketingReadApply(unread,
        lines.map((l) => ({ field: l.field, whole: true,
      proven: "yes" as const })));
      if ("error" in got) throw new Error(got.error);
      expect(got.short).toEqual([]);
      expect(await marketingListMissing(store, "client-read",
        service as never)).toEqual([]);
      const review = { whole: got.whole,
        print: marketingStandingPrint(got.state) };
      const read = { ...got.state, review } as never;
      expect(marketingReadLines(read)).toEqual([]);
      const one = lines[0]!.field;
      const changed = { ...got.state, review,
        floor: { ...got.state.floor, [one]: { value: "new words",
          at: r.record.startedAt, said: "0" } } } as never;
      // the changed line, and the legal ones again
      const again = marketingReadLines(changed).map((l) => l.field);
      expect(again).toContain(one);
      expect(again.length).toBeLessThan(lines.length);
    });

  it("no payment while a line's value has no yes from the reader",
    async () => {
      const { store, r } = await stored(service as never);
      const owed = () => marketingListMissing(store, "client-read",
        service as never);
      const put = async (change: object) => {
        const now = await store.get("client-read", "intake-chat",
          marketingChatKey("client-read", service as never));
        if (!now.ok) throw new Error("no list");
        await store.replace("client-read", "intake-chat",
          { ...now.record, ...change }, now.version);
      };
      const whole = r.record.review!.whole!;
      // never read, or read with one line left without a yes
      await put({ review: { ...r.record.review, whole: [] } });
      expect(await owed()).toEqual([UNREAD]);
      await put({ review: { ...r.record.review,
        whole: whole.slice(1) } });
      expect(await owed()).toEqual([UNREAD]);
      // read whole, then the value changed
      const one = whole[0]!.split(":")[0]!;
      await put({ review: r.record.review, floor: { ...r.record.floor,
        [one]: { ...r.record.floor[one]!, value: "another thing" } } });
      expect(await owed()).not.toEqual([]);
    });

  it("an answer for a line that does not exist counts for nothing",
    async () => {
      const { r } = await stored(service as never);
      const st = { ...r.record, review: undefined };
      const lines = marketingReadLines(st);
      const made = { field: "no-such-line", whole: true };
      expect(marketingReadApply(st, [made, ...lines.slice(1).map((l) =>
        ({ field: l.field, whole: true,
      proven: "yes" as const }))])).toHaveProperty("error");
      const got = marketingReadApply(st, [made, ...lines.map((l) =>
        ({ field: l.field, whole: true,
      proven: "yes" as const }))]);
      if ("error" in got) throw new Error(got.error);
      expect(got.whole).toHaveLength(lines.length);
      expect(got.whole.join()).not.toContain("no-such-line");
    });

  it("a line left unanswered is no answer at all", async () => {
    const { r } = await stored(service as never);
    const unread = { ...r.record, review: undefined };
    const got = marketingReadApply(unread,
      marketingReadLines(unread).slice(1)
        .map((l) => ({ field: l.field, whole: true,
      proven: "yes" as const })));
    expect(got).toEqual({ error: expect.stringMatching(
      /did not answer every line/) });
  });
});

describe("in the chat", () => {
  const ready = { say: `Shall I send this? ${READBACK}`, floor: NEW_FLOOR,
    brief: BRIEF, brandSource: BRAND_NONE, ...GUARD, ready: true };
  const halfOffer = { ...YES, lines: NEW_FLOOR.map((f) => f.field === "offer"
    ? { field: f.field, whole: false, missing: "the prices" }
    : { field: f.field, whole: true, proven: "yes" as const }) };

  it("reopens the half line, asks for it, and reads it again", async () => {
    const again = { ...ready, floor: [{ field: "offer",
      value: inFull("website", "offer", "Cakes from AED 90") }] };
    const h = await chatRig([() => ({ say: "What does the business do?" }),
      () => ready,
      () => ({ say: "What are your prices?" }), () => again],
    [halfOffer, HELD]);
    await h.chat.start({ client: "demo-bakery", order: "o-1",
      service: "website" });
    const a = await h.chat.reply("demo-bakery", "Here is all of it.");
    expect(a.ok && a.state.ready).toBe(false);
    expect(a.ok && a.state.floor["offer"]).toBeUndefined();
    expect(h.seen.map((x) => x.notice).join(" "))
      .toMatch(/offer: missing the prices/);
    const b = await h.chat.reply("demo-bakery", "Cakes from AED 90.");
    expect(b.ok && b.state.ready).toBe(true);
    // the changed line, and the legal ones again: a verdict is over all
    const reread = h.reviews.at(-1)!.lines!;
    expect(reread.map((l) => l.field)).toContain("offer");
    expect(reread.length).toBeLessThan(NEW_FLOOR.length / 2);
    // the client's words went whole to the reader
    expect(reread.find((l) => l.field === "offer")!.said.join(" "))
      .toContain("Cakes from AED 90.");
  });

  it("opens no payment when the reader leaves one line out", async () => {
    const leftOut = { ...YES, lines: NEW_FLOOR.slice(1)
      .map((f) => ({ field: f.field, whole: true,
      proven: "yes" as const })) };
    const h = await chatRig([() => ({ say: "What does the business do?" }),
      () => ready, () => ready, () => ready, () => ready, () => ready,
      () => ready, () => ready, () => ready], [leftOut, leftOut, leftOut,
      leftOut, leftOut, leftOut, leftOut, leftOut]);
    await h.chat.start({ client: "demo-bakery", order: "o-1",
      service: "website" });
    const a = await h.chat.reply("demo-bakery", "Here is all of it.");
    expect(a.ok && a.state.ready).toBeFalsy();
    const yes = await h.chat.confirm("demo-bakery", "yes");
    expect(yes).toMatchObject({ ok: false });
    expect(await marketingListMissing(h.r.ports.store, "demo-bakery",
      "website", "o-1")).not.toEqual([]);
    // the reader was asked, and every line but the one had its yes
    expect(h.reviews.length).toBeGreaterThan(0);
  });
  it("opens it when the same reader answers every line", async () => {
    const h = await chatRig([() => ({ say: "What does the business do?" }),
      () => ready], [{ ...YES, lines: NEW_FLOOR
      .map((f) => ({ field: f.field, whole: true,
      proven: "yes" as const })) }]);
    await h.chat.start({ client: "demo-bakery", order: "o-1",
      service: "website" });
    const a = await h.chat.reply("demo-bakery", "Here is all of it.");
    expect(a.ok && a.state.ready).toBe(true);
  });

  // a put-off no word list knows is the reader's to catch (5dq)
  it.each(["أشوف وأرد عليك", "I'll tell you after Eid", "ba3dain"])(
    "reopens the line by name when the reader says no: %s", async (v) => {
      const sent = { ...ready, floor: NEW_FLOOR.map((f) =>
        f.field === "offer" ? { field: "offer", value: v } : f) };
      const no = { ...YES, lines: NEW_FLOOR.map((f) =>
        f.field === "offer" ? { field: f.field, whole: false,
          missing: "what they sell" } : { field: f.field, whole: true,
            proven: "yes" as const }) };
      const h = await chatRig([() => ({ say: "What do you sell?" }),
        () => sent, () => ({ say: "What do you sell?" })], [no, no]);
      await h.chat.start({ client: "demo-bakery", order: "o-1",
        service: "website" });
      const a = await h.chat.reply("demo-bakery", v);
      expect(a.ok && a.state.floor["offer"]).toBeUndefined();
      expect(a.ok && a.state.ready).toBeFalsy();
      expect(h.seen.map((x: any) => x.notice ?? "").join(" "))
        .toContain("offer: missing what they sell");
      expect(await marketingListMissing(h.r.ports.store, "demo-bakery",
        "website", "o-1")).not.toEqual([]);
    });

  it("keeps a withdrawn answer marked to confirm", async () => {
    const gone = { ...ready, ready: false, floor: [{ field: "offer",
      value: "let me check that again" }] };
    const h = await chatRig([() => ({ say: "What does the business do?" }),
      () => ({ ...ready, ready: false }), () => gone, () => gone,
      () => gone, () => gone, () => ({ say: "Is it still so?" })], []);
    await h.chat.start({ client: "demo-bakery", order: "o-1",
      service: "website" });
    await h.chat.reply("demo-bakery", "Here is all of it.");
    const a = await h.chat.reply("demo-bakery",
      "let me check that again");
    expect(a.ok && a.state.floor["offer"]).toBeDefined();
    expect(a.ok && a.state.prefilled?.["offer"]).toBe("read");
  });

  it("keeps across turns what a word guard sent back once", async () => {
    const turn = (offer: string) => ({ ...ready, ready: false,
      floor: NEW_FLOOR.map((f) => f.field === "offer"
        ? { field: f.field, value: offer } : f) });
    const fine = turn("fine");
    const yes = { ...ready, ready: false,
      floor: [{ field: "offer", value: "yes" }] };
    const ask = { ...ready, ready: false,
      say: "You said fine: is that your offer?", asksBack: "offer",
      floor: NEW_FLOOR.filter((f) => f.field !== "offer") };
    const h = await chatRig([() => ({ say: "What is the offer?" }),
      () => fine, () => ask, () => yes, () => ask, () => ask], []);
    await h.chat.start({ client: "demo-bakery", order: "o-1",
      service: "website" });
    const a = await h.chat.reply("demo-bakery", "fine");
    expect(a.ok && a.state.floor["offer"]).toBeUndefined();
    expect(a.ok && a.state.sentBack?.["offer"]?.value).toBe("fine");
    const b = await h.chat.plain("demo-bakery", "yes, that is right");
    expect(b.ok && b.state.floor["offer"]?.value).toBe("fine");
  });
});

// an answer the client did not plainly agree to is the reader's (5dq)
describe("a held answer left to the reader", () => {
  const read = (verdict?: { whole: boolean; value?: string }) => {
    const st = { service: "website", review: undefined, turns: [
      { from: "client" as const, text: "nah", at: "2026-12-31" }],
    floor: { offer: { value: "later", at: "2026-12-31", said: "0",
      toRead: { question: "Is later your offer?", reply: "nah" } } } } as
      never;
    return { st, lines: marketingReadLines(st), got: verdict
      && marketingReadApply(st, [{ field: "offer", missing: "the offer",
        ...verdict }]) };
  };
  it("gets the words held, our question and their reply", () => {
    expect(read().lines).toMatchObject([{ field: "offer", saved: "later",
      asked: "Is later your offer?", reply: "nah" }]);
  });
  it.each([[{ whole: true }, "later"],
    [{ whole: true, value: "Cakes" }, "Cakes"],
    [{ whole: false }, undefined]])("lays %j on the line",
    (verdict, value) => {
      const got = read(verdict).got as { state: { floor: any } };
      expect(got.state.floor.offer?.value).toBe(value);
      expect(got.state.floor.offer?.toRead).toBeUndefined();
    });
});
