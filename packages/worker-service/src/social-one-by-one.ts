// The one-at-a-time mode of a social order (LEDGER 4wr): a piece is
// made and shown, and the next is made only once the owner approved it
// or commented. Every comment so far is handed to the maker.
import { runSlot } from "./jobs";
import { save, show, tell, type Ctx } from "./social-order-ctx";
import { socialLine } from "./social-order-lines";
import { carry } from "./social-order-make";
import type { PieceState } from "./social-order-types";

const answered = (p: PieceState | undefined) => p === undefined
  || p.status === "approved" || p.request !== undefined;

async function makeOne(c: Ctx, n: number) {
  const comments = c.rec.pieces.flatMap((p) => p.request ?? []);
  const made = await c.p.makeNext!(c.client, c.order, n, c.at, comments);
  if (!made.ok) return { ok: false as const, code: "failed" as const,
    message: made.message };
  const p: PieceState = { ...made.piece, status: "held", stage: "first",
    reminded: false, revised: 0, check: "todo" };
  c.rec.pieces.push(p);
  await save(c);
  await carry(c, p);
  if (p.check === "passed" && p.status === "held") {
    await show(c, p, "preview");
    await save(c);
  }
  return { ok: true as const };
}

/** Makes the next piece when the last one has the owner's word. With
 * no one-piece maker the order waits: it is never made in bulk. */
export async function makeNextPiece(c: Ctx, count: number) {
  const n = c.rec.pieces.length;
  if (n >= count || !answered(c.rec.pieces[n - 1]) || !c.p.makeNext) return;
  if (n === 0) await tell(c, "making", "stage",
    socialLine("making", { count }));
  const ran = await runSlot(c.e, c.row, c.client,
    `${c.order}:make:${n}`, `social-order:${c.order}`, c.at, c.zone,
    () => makeOne(c, n));
  if (ran) c.out.push(ran);
}
