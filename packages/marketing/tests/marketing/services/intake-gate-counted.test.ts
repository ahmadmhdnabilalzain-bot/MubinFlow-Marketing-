// What is counted at every turn: the permit question by its value as it
// stands, and asked-but-never-answered; and one press checks all.
import { describe, expect, it } from "vitest";
import { marketingAsks } from "../../../src/marketing";
import { CLIENT } from "./intake-chat-kit";
import { base, floorOf, gateChat, ready, talk }
  from "./intake-gate-kit";

const HELD = { licence: "DED 4432" };
const LIC = "Licence DED 4432.";
const rowsOf = async (store: any) =>
  (await marketingAsks(store, CLIENT))
    .filter((a) => /permit/i.test(a.words));
const permit = (value: string) =>
  ({ ...base, floor: [{ field: "permits", value }] });

describe("the permit question, by value at every turn", () => {
  it("none again after a number waits on our team again", async () => {
    const c = await gateChat();
    await c.say(`We have no permit. ${LIC}`,
      ready({ ...HELD, permits: "We have no permit" }));
    expect(await rowsOf(c.store)).toHaveLength(1);
    await c.say("Our permit is 88.",
      { ...permit("Permit 88"), ready: true });
    expect(await rowsOf(c.store)).toHaveLength(0);
    await c.say("Wrong, we have no permit.",
      permit("We have no permit"));
    expect(await rowsOf(c.store)).toHaveLength(1);
  });
});

describe("asked about the permit and not answered", () => {
  it("two answers on, it is our team's and holds nothing", async () => {
    const c = await gateChat();
    const all = floorOf(HELD).filter((f) => f.field !== "permits");
    await c.say(LIC, { ...base, floor: all,
      say: "Do you hold a permit?", asking: ["permits"] });
    await c.say("Let me think.");
    expect(await rowsOf(c.store)).toHaveLength(0);
    await c.say("What do you mean?");
    expect(await rowsOf(c.store)).toHaveLength(1);
    await c.say("That is all.", { ...base, floor: [], ready: true });
    expect(await c.opens()).toBe(true);
    expect(await rowsOf(c.store)).toHaveLength(1);
  });
});

describe("the permit the only thing left, asked in no marked way", () => {
  it("two answers on, it is our team's", async () => {
    const c = await gateChat();
    const all = floorOf(HELD).filter((f) => f.field !== "permits");
    await c.say(LIC, { ...base, floor: all, say: "Anything else?" });
    await c.say("Let me think.");
    await c.say("What do you mean?");
    expect(await rowsOf(c.store)).toHaveLength(1);
  });
});

describe("a licence given late, the permit never marked as asked", () => {
  it("does not wait on each other", async () => {
    const c = await gateChat();
    const all = floorOf(HELD).filter((f) => f.field !== "permits");
    const mute = { ...base, floor: all, say: "Anything else?" };
    await c.say("We have no licence.", { ...mute,
      floor: floorOf({ licence: "We have none" })
        .filter((f) => f.field !== "permits") });
    await c.say(LIC, mute);
    await c.say("Let me think.");
    await c.say("What do you mean?");
    expect(await rowsOf(c.store)).toHaveLength(1);
  });
});
