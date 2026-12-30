"use server";
// The client's acts on the month page (LEDGER 4wm, 4ry, 4xa): approve a
// post or ask a change (two rounds); approve or edit a video's script.
// Each goes through the
// seat's own client; the answer comes back to the same post.
import { heard } from "../../../../server/heard";
import { redirect } from "next/navigation";
import { withoutBase } from "../../../../lib/base-path";
import { actOn, chooseDirection } from "../../../../server/social-view";
import { requireClientPerson } from "../../../../server/seat";

const text = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

async function act(f: FormData, a: Parameters<typeof actOn>[4]) {
  const seat = await requireClientPerson();
  const order = text(f, "order"), piece = text(f, "piece");
  const r = await actOn(seat, seat.client, order, piece, a);
  const u = new URL(`/client/month/${encodeURIComponent(order)}`,
    "http://x");
  u.searchParams.set(r.ok ? "r" : "e", r.ok ? "ok" : r.code);
  u.searchParams.set("piece", piece);
  redirect(withoutBase(u.pathname) + u.search
    + `#piece-${encodeURIComponent(piece)}`);
}

export const approveMonthPiece = async (f: FormData) =>
  act(f, { kind: "approve" });
export const approveScript = async (f: FormData) =>
  act(f, { kind: "script-approve" });
export const editScript = async (f: FormData) =>
  act(f, { kind: "script-edit", text: text(f, "text") });
export const commentMonthPiece = async (f: FormData) => {
  await heard((await requireClientPerson()).client, "month",
    text(f, "text"));
  return act(f, { kind: "comment", text: text(f, "text") });
};

/** Picks one of the three campaign ideas, or says another. */
export async function pickDirection(f: FormData) {
  const seat = await requireClientPerson();
  const order = text(f, "order");
  await heard(seat.client, "direction", text(f, "text"));
  const r = await chooseDirection(seat, seat.client, order,
    text(f, "pick") || text(f, "text"));
  const u = new URL(`/client/month/${encodeURIComponent(order)}`,
    "http://x");
  u.searchParams.set(r.ok ? "r" : "e", r.ok ? "ok" : r.code);
  redirect(withoutBase(u.pathname) + u.search + "#direction");
}
