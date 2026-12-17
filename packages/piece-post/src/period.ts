import { postPiece } from "./post";
import type {
  Approval, Piece, PostResult, Seams, Slot,
} from "./types";

const DAY_MS = 86_400_000;
const KEY = /^(\d{4}-\d{2}-\d{2})-([1-9]\d{0,2})d$/;
const dayAt = (start: string, n: number) =>
  new Date(Date.parse(`${start}T00:00:00Z`) + n * DAY_MS)
    .toISOString().slice(0, 10);

/** `count` slots spread evenly over a period (its key, "2026-12-20-45d",
 * Gulf dates), at `time`, one a day at most, none before `from` (a
 * Gulf date inside the period). None when the key is no period. */
export function periodSlots(period: string, count: number,
  time = "19:30", from?: string): Slot[] {
  const m = KEY.exec(period);
  if (m === null || Number.isNaN(Date.parse(m[1]!))) return [];
  const start = m[1]!;
  const end = dayAt(start, Number(m[2]) - 1);
  const first = from !== undefined && from > start ? from : start;
  const days = Math.round((Date.parse(end) - Date.parse(first)) / DAY_MS)
    + 1;
  if (days < 1) return [];
  const step = Math.max(1, Math.floor(days / Math.max(1, count)));
  return Array.from({ length: count }, (_, i) => {
    const n = Math.min(days - 1, i * step);
    return { id: `${period}-slot-${String(i + 1).padStart(2, "0")}`,
      date: dayAt(first, n), time };
  });
}

/** Schedules a period: one slot a piece, in order. A refusal stops
 * that piece only; the rest of the period goes on. */
export async function postPeriod(pieces: Piece[],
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
