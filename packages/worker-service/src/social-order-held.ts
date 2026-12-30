// A social piece held on a talk goes the way every held step goes
// (order-held.ts): a row, one alarm, and the answer to it, or the clock
// for a silent talk, carried to the talk.
import { closeAnswered, closeRows } from "./order-close";
import { carried, holdRun } from "./order-held";
import type { OrderRecord } from "./order-kind";
import { save, tell, type Ctx } from "./social-order-ctx";
import { socialLine } from "./social-order-lines";
import type { PieceState } from "./social-order-types";
import type { HeldRow } from "./types";

/** What can be held: a piece, or the order's make step. */
type Held = Pick<PieceState, "talkHeld">;

/** Which step a row belongs to: a piece's own, or the order's make. */
const stepOf = (p: Held) => "id" in p ? `piece:${String(p.id)}` : "make";

/** A piece (or the make) passed: its own answered rows are over. */
export const piecePassed = (c: Ctx, p: Held) =>
  closeAnswered(c.e, c.client, c.order, c.at, stepOf(p));

/** Raises the alarms of a held piece's rows and notes them on it. */
export async function raiseHeld(c: Ctx, p: Held, rows?: HeldRow[]) {
  const noted: Pick<OrderRecord, "held"> =
    p.talkHeld ? { held: p.talkHeld } : {};
  delete p.talkHeld;
  if (!rows?.length) return;
  await holdRun(c.e, c.client, c.order, noted,
    { ok: false, code: "held", message: "", held: rows }, c.at, stepOf(p));
  p.talkHeld = noted.held!;
}

/** The set's one answer ends the wait of every post held by it, and
 * "remake" sends the named ones to be judged, and so made, again. */
function faceSaid(c: Ctx, said: { matter: string; remake?: boolean }) {
  const ids = said.matter.slice("set-face/".length).split(",");
  for (const q of c.rec.pieces) {
    const again = said.remake && ids.includes(q.id)
      && q.status !== "approved";
    const waited = q.talkHeld?.some((h) => h.matter === said.matter);
    if (!again && !waited) continue;
    const left = q.talkHeld?.filter((h) => h.matter !== said.matter) ?? [];
    if (left.length) q.talkHeld = left;
    else delete q.talkHeld;
    delete q.checkedAt;
    if (again) Object.assign(q, { status: "held", check: "returned" });
  }
}

/** True while the set waits on its two faces: it is not shown. */
export const faceAsked = (pieces: readonly PieceState[]) => pieces.some(
  (p) => p.talkHeld?.some((h) => h.matter.startsWith("set-face/")));

/** Carries each answer, or the clock, to the piece's talk, once. False
 * while one of its alarms still waits. */
export async function heldAnswered(c: Ctx, p: Held,
  keep: () => Promise<void>): Promise<boolean> {
  const rec: Pick<OrderRecord, "held"> =
    p.talkHeld ? { held: p.talkHeld } : {};
  return carried(c.e, c.client, rec, c.at,
    async (said) => {
      await c.p.release?.(c.client, c.order, said);
      if (said.matter.startsWith("set-face/")) faceSaid(c, said);
    }, async () => {
      if (rec.held) p.talkHeld = rec.held;
      else delete p.talkHeld;
      await keep();
    });
}

/** A stop on a client's change ends the change: the piece is what it was
 * and can be approved, no round is spent, and the client is told. */
export async function endChange(c: Ctx, p: PieceState) {
  const before = p.before!;
  await closeRows(c.e, c.client, p.talkHeld ?? [], "stopped", c.at);
  // told before anything is kept, under the request's own key: a failure
  // between the two is done again and says nothing twice
  await tell(c, `${p.id}/not-changed/${p.asked ?? ""}`, "stage",
    socialLine("not-changed"));
  for (const k of Object.keys(p)) delete p[k as keyof PieceState];
  Object.assign(p, before, { shownAt: c.at, awaitsYes: true,
    reminded: false });
  await save(c);
}

/** Ends a held change that a person has stopped. */
export async function endedByStop(c: Ctx, p: PieceState): Promise<boolean> {
  if (!p.before || !p.talkHeld?.some((h) => h.stopped)) return false;
  await endChange(c, p);
  return true;
}
