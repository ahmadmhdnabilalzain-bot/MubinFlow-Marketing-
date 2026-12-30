// A social piece's row is that piece's: another piece passing closes none
// of it, so a piece that keeps failing stays one row and is counted.
import { describe, expect, it } from "vitest";
import {
  marketingAnswerAlarm, marketingMemoryStore, marketingRound,
} from "@payroll/marketing/marketing";
import {
  heldAnswered, piecePassed, raiseHeld,
} from "../src/social-order-held";
import type { Ctx } from "../src/social-order-ctx";
import type { PieceState } from "../src/social-order-types";

const C = "demo-bakery";
const at = (day: number) => `2027-01-${String(day).padStart(2, "0")}`
  + "T09:00:00.000Z";

describe("a piece's row while another piece passes", () => {
  it("is one row, answered three times", async () => {
    const store = marketingMemoryStore();
    const c = { e: { host: { ports: { store } } }, client: C, order: "o1",
      at: at(1), p: {} } as unknown as Ctx;
    const b = { id: "p2" } as PieceState;
    const a = { id: "p1" } as PieceState;
    const rows = async () => {
      const l = await store.list(C, "alarm");
      return l.ok ? l.records.map((x) => x.record) : [];
    };
    const hold = (day: number) => raiseHeld(Object.assign(c,
      { at: at(day) }), b, [{ order: "o1", matter: "p2/copy-review",
    to: "account-manager",
      why: "silent", at: at(day) }]);
    // the app reads the row and presses with the round it shows
    const press = async (round: number, day: number) => {
      const [row] = await rows();
      return marketingAnswerAlarm(store, C, "talk-held", row!.subject,
        at(day), "account-manager",
        { kind: "action", words: "Go on.", goOn: true, round });
    };
    const read = async () => marketingRound((await rows())[0]!);
    await hold(1);
    let stale: number | undefined;
    for (let n = 1; n <= 3; n++) {
      if (stale !== undefined) {
        // an old sight of the row is refused and buys nothing
        const [was] = await rows();
        expect((await press(stale, n * 3)).ok).toBe(false);
        const [now] = await rows();
        expect(now!.answer).toBeUndefined();
        expect(now!.goOns).toBe(was!.goOns);
      }
      stale = await read();
      expect(await press(stale, n * 3)).toEqual({ ok: true });
      await heldAnswered(Object.assign(c, { at: at(n * 3) }), b,
        async () => undefined);
      // piece one passes while two still waits on its maker
      await piecePassed(c, a);
      await hold(n * 3 + 1);
    }
    const [row, ...more] = await rows();
    expect(more).toEqual([]);
    expect(row!.figures).toContain("Answered 3 times");
    // and its own passing ends it
    expect(await press(await read(), 20)).toEqual({ ok: true });
    await piecePassed(Object.assign(c, { at: at(21) }), b);
    expect((await rows())[0]!.closedAt).toBe(at(21));
  });
});
