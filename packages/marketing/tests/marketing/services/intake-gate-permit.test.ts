// The permit line is closed only by the gate's verdict: they have it,
// they have none (a true answer, one row, nothing waits), or unclear,
// which is asked again (4gk, 5dq).
import { describe, expect, it } from "vitest";
import { marketingAsks } from "../../../src/marketing";
import { CLIENT } from "./intake-chat-kit";
import { gateChat, ready, talk } from "./intake-gate-kit";

const HELD = { licence: "DED 4432" };
const chat = async (permits: string) => {
  const c = await gateChat();
  await c.say(`${permits}. Licence DED 4432.`,
    ready({ ...HELD, permits }));
  const permitRows = async () => (await marketingAsks(c.store, CLIENT))
    .filter((a) => a.words.includes("no permit number"));
  return { ...c, permitRows };
};

describe("the permit line", () => {
  it("has none: closed, one row to the team, payment opens", async () => {
    const c = await chat("We have no permit");
    expect(await c.opens()).toBe(true);
    expect(await c.permitRows()).toHaveLength(1);
  });

  it("has it: closed, and no row", async () => {
    const c = await chat("Permit 88 from the municipality");
    expect(await c.opens()).toBe(true);
    expect(await c.permitRows()).toHaveLength(0);
  });

  it("unclear: not closed, asked again, no payment", async () => {
    const c = await chat("not sure");
    expect(await c.opens()).toBe(false);
    expect((await c.record()).floor["permits"]).toBeUndefined();
    expect((await c.door()).join()).toContain("Permit");
  });

  // one unclear the word check refuses, and one it leaves to the reader
  it.each(["not sure", "it depends on the event"])(
    "still unclear when asked again (%s): one row, nothing waits",
    async (words) => {
      const c = await chat(words);
      expect(await c.opens()).toBe(false);
      const ask = { say: "Do you hold that permit?", asking: ["permits"] };
      const put = ready({ ...HELD, permits: words });
      // sent back, the seat asks; their answer is the same
      await c.say(`Really, ${words}.`, put, false, ask);
      await c.say(`I said: ${words}.`, put, false, ask);
      await c.say("That is all.", { ...ready(HELD), floor: [] });
      expect(await c.opens()).toBe(true);
      const rows = await marketingAsks(c.store, CLIENT);
      expect(rows.filter((r) => /permit/i.test(r.words))).toHaveLength(1);
    });

  it("taken back later, it is read again before money", async () => {
    const c = await chat("Permit 88 from the municipality");
    await c.say("Our permit was cancelled.", talk("Noted."));
    await c.say("That is all.", { ...ready(HELD), floor: [] });
    expect(await c.opens()).toBe(true);
    expect(await c.permitRows()).toHaveLength(1);
  });
});
