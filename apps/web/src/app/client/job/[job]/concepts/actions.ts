"use server";
// The client's own pick of a concept: the signed-in owner's seat, the
// same function the API's pick calls (LEDGER 4qp).
import { redirect } from "next/navigation";
import { requireClientPerson } from "../../../../../server/seat";
import { orderOfJob, pickConcept } from
  "../../../../../server/data/mine-concepts";

export async function pickAction(f: FormData) {
  const seat = await requireClientPerson();
  const job = String(f.get("job") ?? "");
  const order = await orderOfJob(seat, seat.client, job);
  const base = `/client/job/${encodeURIComponent(job)}/concepts`;
  if (!order) redirect(`${base}?e=not-found`);
  const r = await pickConcept(seat, seat.client, order, {
    concept: String(f.get("concept") ?? ""),
    comments: String(f.get("comments") ?? "") });
  redirect(r.ok ? `${base}?r=ok` : `${base}?e=${r.code}`);
}
