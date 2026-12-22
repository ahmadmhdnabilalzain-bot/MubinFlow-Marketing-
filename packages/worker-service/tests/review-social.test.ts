// Review of the one-at-a-time order: a piece whose senior check threw
// is checked again, and is never left for good.
import { describe, expect, it } from "vitest";
import { MIX1, monthPieces, monthRig } from "./social-month-kit";

describe("a check that never ended", () => {
  it("is run again on a later tick, without a second make", async () => {
    const r = monthRig({ mix: MIX1 });
    r.facts.oneByOne = true;
    r.facts.count = 3;
    let made = 0, asked = 0;
    r.ports.makeNext = async (_c, _o, n) => { made++;
      return { ok: true, piece: monthPieces(MIX1)[n]! }; };
    const seat = r.ports.senior;
    r.ports.senior = async (...a) => {
      if (++asked === 1) throw new Error("seat is down");
      return seat(...a); };
    await r.tick();
    r.hours(100);
    await r.tick();
    const pieces = (await r.state())!.pieces;
    expect(pieces.map((p) => p.status)).toEqual(["waiting"]);
    expect(made).toBe(1);
  });
});
