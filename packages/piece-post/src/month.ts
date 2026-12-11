import { postPiece } from "./post";
import type {
  Approval, Piece, PostResult, Seams, Slot,
} from "./types";

const lastDay = (month: string) => {
  const [y, m] = month.split("-").map(Number) as [number, number];
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
};

/** `count` slots spread evenly over a month (Gulf dates), at `time`,
 * one a day at most, none before `from` (a Gulf date). */
export function monthSlots(month: string, count: number, time = "19:30",
  from = `${month}-01`): Slot[] {
  const first = Math.max(1, Number(from.slice(8)) || 1);
  const days = lastDay(month) - first + 1;
  const step = Math.max(1, Math.floor(days / Math.max(1, count)));
  return Array.from({ length: count }, (_, i) => {
    const d = Math.min(lastDay(month), first + i * step);
    return { id: `${month}-slot-${String(i + 1).padStart(2, "0")}`,
      date: `${month}-${String(d).padStart(2, "0")}`, time };
  });
}

/** Schedules a month: one slot a piece, in order. A refusal stops
 * that piece only; the rest of the month goes on. */
export async function postMonth(pieces: Piece[],
  approvals: Map<string, Approval>, slots: Slot[], seams: Seams):
Promise<PostResult[]> {
  const out: PostResult[] = [];
  for (const [i, p] of pieces.entries()) {
    const slot = slots[i];
    out.push(slot ? await postPiece(p, approvals.get(p.spec.id), slot,
      seams) : { ok: false, code: "bad-slot",
      reason: `no slot for ${p.spec.id}` });
  }
  return out;
}
