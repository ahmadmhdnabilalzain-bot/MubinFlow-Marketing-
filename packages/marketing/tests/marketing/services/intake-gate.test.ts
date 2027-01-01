// LEDGER 5dq: one gate. Payment opens only on a verdict that read all
// that stands now; anything said, sent or ruled since makes it void.
import { describe, expect, it } from "vitest";
import { marketingAskAnswer, marketingPayNeeds, marketingReadApply,
  marketingReadLines }
  from "../../../src/marketing";
import { CLIENT } from "./intake-chat-kit";
import { again, gateChat as chat, licence, ready, rest, talk }
  from "./intake-gate-kit";

describe("the gate", () => {
  it("opens for a client who holds everything", async () => {
    const c = await chat();
    await c.say("DED 4432, here is everything.",
      ready({ licence: "DED 4432" }));
    expect(await c.opens()).toBe(true);
  });
  it("a ruling given after the words stands", async () => {
    const c = await chat();
    await c.say("We have none", licence("We have none"));
    await c.rule("settled: DED 4432");
    await c.say("Here is the rest.", rest);
    expect(await c.opens()).toBe(true);
  });
  it("A: a ruled licence, approved, reopened and denied", async () => {
    const c = await chat();
    await c.say("We have none", licence("We have none"));
    await c.rule("settled: DED 4432");
    await c.say("Here is the rest.", rest);
    expect(await c.opens()).toBe(true);
    await c.h.chat.reopen(CLIENT, "a change");
    await c.say("We have no licence", licence("We have no licence"));
    expect(await c.opens()).toBe(false);
    await c.say("That is all.", again);
    expect(await c.opens()).toBe(false);
  });
  it("B: a correction after the row, then the team answers it",
    async () => {
      const c = await chat();
      await c.say("We have none", licence("We have none"));
      const [first] = await c.rows();
      await c.say("Correction: cancelled last month",
        ready({ licence: "Correction: cancelled last month" }));
      expect((await c.rows()).map((r) => r.words).join())
        .toContain("cancelled last month");
      expect(await c.rows()).toHaveLength(1);
      // the team answers the row that quoted the first words
      await marketingAskAnswer(c.store, CLIENT, first!.id,
        "settled: DED 4432");
      await c.say("Anything else?", again);
      expect(await c.opens()).toBe(false);
    });
  it("C: words sent with a file are kept, and no yes passes them",
    async () => {
      const c = await chat();
      await c.say("DED 4432, here is everything.",
        ready({ licence: "DED 4432" }));
      let free = () => {};
      const put = c.h.r.ports.files.put.bind(c.h.r.ports.files);
      c.h.r.ports.files.put = (async (...a: Parameters<typeof put>) => {
        await new Promise<void>((done) => { free = done; });
        return put(...a);
      }) as never;
      const sent = c.h.chat.upload(CLIENT, [{ name: "a.png",
        bytes: new Uint8Array([1]) }], "Stop, our licence is cancelled");
      const words = async () => (await c.record()).turns
        .map((t) => t.text).join();
      await expect.poll(words).toContain("our licence is cancelled");
      expect(await c.opens()).toBe(false);
      free();
      await sent;
      expect(await words()).toContain("our licence is cancelled");
      expect(await c.opens()).toBe(false);
    });
  it("D: a line not whole stays shut though proven", async () => {
    const c = await chat();
    await c.say("DED 4432", ready({ licence: "DED 4432" }));
    const st = { ...await c.record(), review: undefined };
    const r = marketingReadApply(st, marketingReadLines(st).map((l) =>
      ({ field: l.field, whole: l.field !== "licence",
        missing: "the end date", proven: "yes" as const })));
    if ("error" in r) throw new Error(r.error);
    expect(r.state.floor["licence"]).toBeUndefined();
  });
  it("E: a second order is read afresh", async () => {
    const c = await chat();
    await c.say("DED 4432, here is everything.",
      ready({ licence: "DED 4432" }));
    expect(await c.opens()).toBe(true);
    await c.start("o-2");
    expect(await c.door("o-2")).not.toEqual([]);
  });
  it("F: our code adds nothing to the seat's reply", async () => {
    const c = await chat();
    const reply = { say: "What is your licence number?" };
    await c.say("We have none", licence("We have none"), false, reply);
    const now = await c.record();
    const from = now.turns.map((t) => t.from).lastIndexOf("client");
    const said = now.turns.slice(from + 1).map((t) => t.text);
    expect(said).toHaveLength(1);
    expect(said[0]).toMatch(/^What is your licence number\?/);
    // the seat is told what is open, and the page lists it
    expect(marketingPayNeeds(now)).toContain("licence");
  });

  it("G: words no reader has read get their row at the next pass",
    async () => {
      const c = await chat();
      await c.say("Here is the rest.", { ...rest, ready: false });
      await c.say("in process, no licence yet",
        licence("in process, no licence yet"));
      await c.say("We open at nine.", { say: "Noted." });
      expect(await c.rows()).toHaveLength(1);
      expect(await c.opens()).toBe(false);
    });
});

const UNHELD = ["applied, still being processed", "in process",
  "قيد الإصدار", "no", "applied, application 5567",
  "طلب 5567 قيد الإصدار"];

/** The chat with every other answer given. */
async function nearly() {
  const c = await chat();
  await c.say("Here is the rest.", { ...rest, ready: false });
  return c;
}

describe("a needed licence through the chat", () => {
  const unkept = async (v: string, then: string) => {
    const c = await nearly();
    await c.say(v, licence(v));
    await c.say(then, { ...licence(then), ready: true }, then !== v);
    expect((await c.record()).floor["licence"]).toBeUndefined();
    const [row, ...more] = await c.rows();
    expect(more).toEqual([]);
    expect(row!.words).toContain(v);
    expect(await c.opens()).toBe(false);
  };
  it.each(UNHELD)("is not kept by saying it again: %s",
    (v) => unkept(v, v));
  it.each(["ok", "yes", "نعم"])("is not kept by a %s",
    (yes) => unkept("in process", yes));
  it("is taken back by scratch that", async () => {
    const c = await nearly();
    await c.say("DED 4432", { ...licence("DED 4432"), ready: true });
    await c.say("scratch that", licence("scratch that"));
    expect(await c.opens()).toBe(false);
    await c.say("That is all.", again);
    expect(await c.opens()).toBe(false);
    expect(await c.rows()).toHaveLength(1);
  });

  it("H: the row is raised however many turns the next message is",
    async () => {
      const c = await chat();
      await c.say("Here is the rest.", { ...rest, ready: false });
      await c.say("in process, no licence yet",
        licence("in process, no licence yet"));
      const long = `Also, we open at nine. ${"We are new. ".repeat(420)}`;
      await c.say(long, talk("Noted."), true);
      expect(await c.rows()).toHaveLength(1);
    });

  it("I: a reply refused for two questions still raises the row",
    async () => {
      const c = await chat();
      const two = { ...licence("We have none"),
        asking: ["licence", "permits"] };
      await c.say("We have none", two, false, two);
      expect(await c.rows()).toHaveLength(1);
    });
});
