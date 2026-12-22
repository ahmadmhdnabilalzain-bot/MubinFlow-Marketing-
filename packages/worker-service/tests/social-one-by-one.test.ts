// LEDGER 4wr: in the owner's social test order pieces are made one at a
// time; the next is not made until the owner approves or comments, and
// the comments feed it. Nothing is approved by silence.
import { describe, expect, it } from "vitest";
import { openSocialOrder } from "../src/social-order-store";
import { memoryRecords } from "../src/records";
import { MIX1, monthPieces, monthRig } from "./social-month-kit";

function rig() {
  const r = monthRig({ mix: MIX1 });
  r.facts.oneByOne = true;
  r.facts.count = 3;
  const asked: string[][] = [];
  r.ports.makeNext = async (_c, _o, n, _at, comments) => {
    asked.push(comments);
    return { ok: true, piece: monthPieces(MIX1)[n]! };
  };
  const pieces = async () => (await r.state())!.pieces;
  const say = (piece: string, text?: string) => r.acts.push({ piece,
    id: `a${r.acts.length}-${piece}-${text ?? "ok"}`, at: r.now(),
    ...(text ? { kind: "comment", text } : { kind: "approve" }) });
  return { ...r, asked, pieces, say };
}

describe("one piece at a time", () => {
  it("makes one, shows it, and waits, however long", async () => {
    const r = rig();
    await r.tick();
    r.hours(100);
    await r.tick();
    expect((await r.pieces()).map((p) => p.status)).toEqual(["waiting"]);
    expect(r.asked).toHaveLength(1);
    expect(r.calls.make).toBe(0);
  });
  it("makes the next on approval or comment, comments fed", async () => {
    const r = rig();
    await r.tick();
    r.say("p1", "warmer light");
    await r.tick();
    expect(r.asked[1]).toEqual(["warmer light"]);
    r.say("p2");
    await r.tick();
    expect(await r.pieces()).toHaveLength(3);
  });
  it("delivers only when every piece is made and approved", async () => {
    const r = rig();
    await r.tick();
    r.say("p1");
    await r.tick();
    expect((await r.state())!.delivered).toBeUndefined();
    r.say("p2");
    await r.tick();
    r.say("p3");
    await r.tick();
    expect((await r.state())!.delivered).toBe(true);
  });
  it("never makes the set in bulk without a one-piece maker", async () => {
    const r = rig();
    delete r.ports.makeNext;
    await r.tick();
    expect(r.calls.make).toBe(0);
    expect(await r.pieces()).toHaveLength(0);
  });
  it("is set when the order is opened", async () => {
    const records = memoryRecords();
    const f = await openSocialOrder(records, { client: "c", order: "o",
      business: "b", count: 16, regulated: false, oneByOne: true });
    expect(f.oneByOne).toBe(true);
  });
});
