// The permit is counted only from a marked asking: one left unasked goes
// back to the seat once, and then the app asks it itself (4gk).
import { describe, expect, it } from "vitest";
import { marketingAsks } from "../../../src/marketing";
import { CLIENT } from "./intake-chat-kit";
import { base, floorOf, gateChat, talk } from "./intake-gate-kit";

const ALL = floorOf({ licence: "DED 4432" })
  .filter((f) => f.field !== "permits");
const rest = { ...base, floor: ALL, say: "Which colours do you like?" };
const colours = talk("Which colours do you like?");
const ASK = { say: "Do you hold a permit?", asking: ["permits"] };
const FILED = "If your subject needs a permit";

const chat = async () => {
  const c = await gateChat();
  const last = async () => (await c.record()).turns.at(-1)!.text;
  const rows = async () => (await marketingAsks(c.store, CLIENT))
    .filter((a) => /permit/i.test(a.words));
  return { ...c, last, rows };
};

describe("the permit, left as the one thing", () => {
  it("a colours question goes back, and the permit is asked", async () => {
    const c = await chat();
    await c.say("Licence DED 4432.", rest, false, ASK);
    expect(await c.last()).toContain("Do you hold a permit?");
    await c.say("Blue and white.", colours, false, colours);
    await c.say("Blue, as I said.", colours, false, ASK);
    // one answer to the first asking, one to the next: now the team's
    expect((await c.record()).permitUnclear?.team).toBe(true);
    expect(await c.rows()).toHaveLength(1);
  });

  it("a seat that never marks it: the app asks it itself", async () => {
    const c = await chat();
    await c.say("Licence DED 4432.", rest, false, colours);
    expect(await c.last()).toContain(FILED);
    expect((await c.record()).permitAsked).toBeDefined();
    await c.say("Blue.", colours, false, colours);
    expect((await c.record()).permitUnclear).toBeUndefined();
    await c.say("White too.", colours, false, colours);
    expect((await c.record()).permitUnclear?.team).toBe(true);
    const [row] = await c.rows();
    expect(row!.words).toContain(FILED);
    expect(row!.words).toContain("Blue.");
    expect(row!.words).toContain("White too.");
    // and the chat goes on: the seat's own reply is kept again
    await c.say("That is all.", colours, false, colours);
    expect(await c.last()).toContain("Which colours");
  });

  it("a ready reply that skips it never stalls the chat", async () => {
    const c = await chat();
    const ready = { ...rest, ready: true, say: base.say };
    const r = await c.say("Licence DED 4432.", ready, false, ready);
    expect(r.ok, r.ok ? "" : r.message).toBe(true);
    expect(await c.last()).toContain(FILED);
  });
});
