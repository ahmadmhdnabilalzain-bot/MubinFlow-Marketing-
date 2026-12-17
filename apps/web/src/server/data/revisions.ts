// What the client's piece page knows about money and changes: whether
// the period is paid (previews show only then), and how many minor
// changes and full reworks are left (LEDGER 4ez, steps 11 and 12).
import {
  marketingPeriodAt, marketingPeriodPayment, marketingRevisionsLeft,
} from "@payroll/marketing/marketing";
import { marketingDayPeriodKey } from "@payroll/contract";
import { previewsShown } from "@payroll/engine/marketing";
import { seatFor, yes, type Result } from "./common";
import type { PostView } from "./mine-types";
import type { Seat } from "../seat";

/** The Gulf day (UTC+4) of a piece's due instant, "2026-12-08". */
export const dayOfDue = (dueAt: string): string => {
  const t = Date.parse(dueAt);
  return Number.isNaN(t) ? dueAt.slice(0, 10)
    : new Date(t + 4 * 3_600_000).toISOString().slice(0, 10);
};

/** A piece as the client may see it: unpaid, no film, no pictures, no
 * caption, and a flag that says why. */
export function shownPost(post: PostView, paid: boolean): PostView {
  return paid ? post : { ...post, media: [], words: "", hidden: true };
}

export type RevisionView = {
  paid: boolean; period: string;
  left: { minor: number; full: number; fullForPeriod: number;
    pieces: number } | null;
};

/** The period's payment and what is left, for one piece. */
export async function revisionViewOf(seat: Seat, client: string,
  post: PostView): Promise<Result<RevisionView>> {
  const s = await seatFor(seat, client, ["client-owner", "client-member"]);
  if (!s.ok) return s;
  const day = dayOfDue(post.dueAt);
  const store = s.value.ports.store;
  const period = await marketingPeriodAt(store, client, day)
    ?? marketingDayPeriodKey(day);
  const m = await marketingPeriodPayment(store, client, period);
  const left = previewsShown(m)
    ? await marketingRevisionsLeft(store, client, period, post.id) : null;
  return yes({ paid: previewsShown(m), period, left });
}
