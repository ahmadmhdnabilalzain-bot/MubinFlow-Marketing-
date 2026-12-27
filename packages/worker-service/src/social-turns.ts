// Whose turn it is when pieces go one at a time (LEDGER 4wr): the order
// waits for the client's word on a piece they were shown, never for one
// held on our side. That one is stepped over, and when it is released it
// takes the next free turn, on a day still ahead.
import { gulfDay } from "./social-calendar";
import { keepStory, save, show, type Ctx } from "./social-order-ctx";
import { nextFreeSlot } from "./social-month";
import type { PieceState } from "./social-order-types";

/** Its script is with the client, or approved and being made. */
const atScript = (p: PieceState) => p.check === "script"
  && (p.scripting?.status === "open" || p.scripting?.failed === undefined);

/** Held by us: nothing of it is with the client or on its way. */
const onOurSide = (p: PieceState) => p.status === "held" && !atScript(p)
  && (p.check !== "passed" || p.standIn);

/** Made, passed, and waiting for its turn to be shown. */
const queued = (p: PieceState) => p.status === "held"
  && p.check === "passed" && !p.standIn;

/** Shown, and the client has said nothing on it. */
export const unanswered = (p: PieceState) => p.status === "waiting"
  && p.request === undefined;

/** The client's word is out, or something is on its way to them. */
export const turnTaken = (pieces: readonly PieceState[]) => pieces.some(
  (p) => p.status !== "approved" && p.request === undefined
    && !onOurSide(p));

/** Pieces the maker was asked for: a piece left out was one of them. */
export const madeSoFar = (c: Ctx) => c.rec.pieces.length
  + (c.rec.notMade ?? []).filter((x) => x.part === undefined).length;

/** A piece that was held keeps its day while it is ahead; past it, it
 * moves as any late post does. */
function dated(c: Ctx, p: PieceState) {
  if (p.checkedAt === undefined || (p.publishAt
    ? p.publishAt > c.at : p.day >= gulfDay(c.at))) return;
  const slot = nextFreeSlot(p, c.rec.pieces, c.at, c.rec.best);
  Object.assign(p, slot, { moved: (p.moved ?? 0) + 1 });
  keepStory(c.rec, p);
}

/** Shows the oldest piece waiting its turn, once nobody else's word is
 * awaited. */
export async function showNext(c: Ctx) {
  if (c.rec.pieces.some(unanswered)) return;
  const p = c.rec.pieces.find(queued);
  if (!p) return;
  dated(c, p);
  // a video made again is a new message, not the first one repeated
  await show(c, p, p.revised > 0 ? "revised" : "preview");
  await save(c);
}
