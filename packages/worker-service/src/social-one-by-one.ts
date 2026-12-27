// The one-at-a-time mode of a social order (LEDGER 4wr): a piece is
// made and shown, and the next is made only once the owner approved it
// or commented. Every comment so far is handed to the maker. A video
// is shown as its script first and made only once that is approved
// (4xa); no step waits on a clock.
import { runSlot } from "./jobs";
import { save, show, tell, type Ctx } from "./social-order-ctx";
import { makingLine, socialLine } from "./social-order-lines";
import { closeRows } from "./order-held";
import { heldAnswered, piecePassed, raiseHeld }
  from "./social-order-held";
import { carry } from "./social-order-make";
import { makeApproved, planned, tellScript } from "./social-script";
import type { PieceState, SocialFacts } from "./social-order-types";
import { settleFirstDay } from "./social-first-day";

/** A piece whose design failed is never shown to be answered: it is held
 * alone, and the next one is made. */
const failedDesign = (p: PieceState) => p.status === "held"
  && (p.design as { failed?: string } | undefined)?.failed !== undefined;

const answered = (p: PieceState | undefined) => p === undefined
  || p.status === "approved" || p.request !== undefined || failedDesign(p);

async function makeOne(c: Ctx, n: number, f: SocialFacts) {
  const comments = c.rec.pieces.flatMap((p) => p.request ?? []);
  // the first day is settled once, so each piece keeps its own day
  c.rec.firstDay ??= settleFirstDay(f.firstDay, f.paidAt ?? c.at).day;
  const made = await c.p.makeNext!(c.client, c.order, n, c.at, comments,
    { count: f.count, firstDay: c.rec.firstDay, mix: f.perPeriod });
  if (!made.ok && made.held) {
    await raiseHeld(c, c.rec, made.held);
    await save(c);
    return { ok: false as const, code: "held" as const, held: made.held,
      message: made.message };
  }
  if (!made.ok) return { ok: false as const, code: "failed" as const,
    message: made.message };
  await closeRows(c.e, c.client, c.rec.talkHeld ?? [], "the step ran", c.at);
  delete c.rec.talkHeld;
  await piecePassed(c, c.rec);
  const p: PieceState = { ...made.piece, status: "held", stage: "first",
    reminded: false, revised: 0,
    ...planned(made.piece, c.at, c.at) };
  c.rec.pieces.push(p);
  await save(c);
  if (p.scripting) await tellScript(c, p);
  else await carryAndShow(c, p);
  return { ok: true as const };
}

/** The senior seat's check, then the piece is shown to the owner. */
export async function carryAndShow(c: Ctx, p: PieceState) {
  await carry(c, p);
  if (p.check === "passed" && p.status === "held") {
    // a video made again is a new message, not the first one repeated
    await show(c, p, p.revised > 0 ? "revised" : "preview");
    await save(c);
  }
}

/** A piece made and kept whose check never ended (the seat failed)
 * is checked again: nothing else would ever take it up. */
export async function checkMade(c: Ctx, take = carryAndShow) {
  for (const p of c.rec.pieces.filter((x) => x.status === "held"
    && x.check === "todo")) {
    const ran = await runSlot(c.e, c.row, c.client,
      `${c.order}:check:${p.id}`, `social-order:${c.order}`, c.at, c.zone,
      async () => {
        await take(c, p);
        return { ok: true };
      });
    if (ran) c.out.push(ran);
  }
}

/** Makes each video whose script the owner approved, then shows it. */
export const makeScripted = (c: Ctx) => makeApproved(c, carryAndShow);

/** Makes the next piece when the last one has the owner's word. With
 * no one-piece maker the order waits: it is never made in bulk. */
export async function makeNextPiece(c: Ctx, f: SocialFacts) {
  const n = c.rec.pieces.length;
  const { count } = f;
  if (n >= count || !answered(c.rec.pieces[n - 1]) || !c.p.makeNext) return;
  if (c.rec.talkHeld && !await heldAnswered(c, c.rec, () => save(c))) return;
  if (n === 0) await tell(c, "making", "stage",
    makingLine(f, count));
  const ran = await runSlot(c.e, c.row, c.client,
    `${c.order}:make:${n}`, `social-order:${c.order}`, c.at, c.zone,
    () => makeOne(c, n, f));
  if (ran) c.out.push(ran);
}
