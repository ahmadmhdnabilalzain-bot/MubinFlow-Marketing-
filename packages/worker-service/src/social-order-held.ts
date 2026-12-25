// A social piece held on a talk goes the way every held step goes
// (order-held.ts): a row, one alarm, and the answer to it carried to
// the talk. No time starts it again.
import { answered, holdRun } from "./order-held";
import type { OrderRecord } from "./order-kind";
import type { Ctx } from "./social-order-ctx";
import type { PieceState } from "./social-order-types";
import type { HeldRow } from "./types";

/** What can be held: a piece, or the order's make step. */
type Held = Pick<PieceState, "talkHeld">;

/** Raises the alarms of a held piece's rows and notes them on it. */
export async function raiseHeld(c: Ctx, p: Held, rows?: HeldRow[]) {
  delete p.talkHeld;
  if (!rows?.length) return;
  const noted: Pick<OrderRecord, "held"> = {};
  await holdRun(c.e, c.client, c.order, noted,
    { ok: false, code: "held", message: "", held: rows }, c.at);
  p.talkHeld = noted.held!;
}

/** Carries each answer to the piece's talk, once. False while one of
 * its alarms is unanswered. */
export async function heldAnswered(c: Ctx, p: Held,
  keep: () => Promise<void>): Promise<boolean> {
  await answered(c.e, c.client, p.talkHeld ?? [], async (said, h) => {
    await c.p.release?.(c.client, c.order, said);
    p.talkHeld = (p.talkHeld ?? []).filter((x) => x !== h);
    await keep();
  });
  if (p.talkHeld?.length) return false;
  delete p.talkHeld;
  return true;
}
