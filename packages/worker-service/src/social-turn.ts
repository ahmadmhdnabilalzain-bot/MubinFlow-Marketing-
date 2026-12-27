// Whose turn a piece of a month is, in one place: an ask to the client
// that is open, for its script or for the piece itself, makes it theirs;
// with no open ask to them it is with us.
import type { PieceState } from "./social-order-types";

export type PieceTurn = "client-script" | "client-piece" | "us";

export const pieceTurn = (p: Pick<PieceState, "status" | "scripting">):
  PieceTurn => p.status === "approved" ? "us"
  : p.scripting?.status === "open" ? "client-script"
    : p.status === "waiting" ? "client-piece" : "us";
