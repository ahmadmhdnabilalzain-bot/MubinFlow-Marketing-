// A social piece held on a talk goes the way every held step goes
// (order-held.ts): a row, one alarm, and the answer to it, or the clock
// for a silent talk, carried to the talk.
import { carried, holdRun } from "./order-held";
import type { OrderRecord } from "./order-kind";
import type { Ctx } from "./social-order-ctx";
import type { PieceState } from "./social-order-types";
import type { HeldRow } from "./types";

/** What can be held: a piece, or the order's make step. */
type Held = Pick<PieceState, "talkHeld">;

/** Raises the alarms of a held piece's rows and notes them on it. */
export async function raiseHeld(c: Ctx, p: Held, rows?: HeldRow[]) {
  const noted: Pick<OrderRecord, "held"> =
    p.talkHeld ? { held: p.talkHeld } : {};
  delete p.talkHeld;
  if (!rows?.length) return;
  await holdRun(c.e, c.client, c.order, noted,
    { ok: false, code: "held", message: "", held: rows }, c.at);
  p.talkHeld = noted.held!;
}

/** Carries each answer, or the clock, to the piece's talk, once. False
 * while one of its alarms still waits. */
export async function heldAnswered(c: Ctx, p: Held,
  keep: () => Promise<void>): Promise<boolean> {
  const rec: Pick<OrderRecord, "held"> =
    p.talkHeld ? { held: p.talkHeld } : {};
  return carried(c.e, c.client, rec, c.at,
    async (said) => c.p.release?.(c.client, c.order, said), async () => {
      if (rec.held) p.talkHeld = rec.held;
      else delete p.talkHeld;
      await keep();
    });
}
