// A piece we hold past its date is ours, said once; the client is blamed
// for nothing, and it keeps its place.
import { expect, it } from "vitest";
import { queuedMessages } from "../src/client-messages";
import { pieceTurn } from "../src/social-turn";
import { MIX1, monthRig } from "./social-month-kit";
import { rig, stub } from "./social-order-kit";

it("a held piece past its date is said to be with us, once", async () => {
  const s = stub({ senior: () => ["not good enough"] });
  const k = rig(s);
  for (let n = 0; n < 80; n += 1) { await k.tick(); k.hours(12); }
  const all = (await queuedMessages(k.rec, "demo-bakery")).map((m) => m.en);
  expect(all.filter((t) => /not approved in time/.test(t))).toEqual([]);
  const late = all.filter((t) => /holding your post for/.test(t));
  // forty days: every piece has passed its date, each said once
  expect(late).toHaveLength(3);
  expect(new Set(late).size).toBe(3);
});

it("a script that waits for the client is not said to be with us",
  async () => {
    const k = monthRig({ regulated: true, plan: true,
      mix: MIX1 });
    for (let n = 0; n < 80; n += 1) { await k.tick(); k.hours(12); }
    const open = (await k.state())!.pieces.filter(
      (p) => p.scripting?.status === "open");
    expect(open.length).toBeGreaterThan(0);
    const all = (await k.msgs()).map((m) => m.en);
    expect(all.filter((t) => /holding your post/.test(t))).toEqual([]);
    expect(all.filter((t) => /waits for your yes to its script/.test(t)).length)
      .toBeGreaterThan(0);
  });

it.each([
  ["script open", "held", "open", "client-script"],
  ["piece open", "waiting", undefined, "client-piece"],
  ["held by us", "held", undefined, "us"],
  ["both", "waiting", "open", "client-script"],
  ["neither", "revising", "approved", "us"],
])("whose turn: %s", (_n, status, script, turn) => {
  expect(pieceTurn({ status, ...(script ? { scripting:
    { status: script } } : {}) } as never)).toBe(turn);
});
