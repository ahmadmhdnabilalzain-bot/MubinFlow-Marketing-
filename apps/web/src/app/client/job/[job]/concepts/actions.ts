"use server";
// The client's own pick of a concept: the signed-in owner's seat, the
// same function the API's pick calls (LEDGER 4qp).
import { redirect } from "next/navigation";
import { requireClientPerson } from "../../../../../server/seat";
import { moreConcepts, orderOfJob, pickConcept } from
  "../../../../../server/data/mine-concepts";
import { sayConcepts } from
  "../../../../../server/data/mine-concept-chat";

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

/** "None of these": one more set of five, once for an order. */
export async function moreAction(f: FormData) {
  const seat = await requireClientPerson();
  const job = String(f.get("job") ?? "");
  const order = await orderOfJob(seat, seat.client, job);
  const base = `/client/job/${encodeURIComponent(job)}/concepts`;
  if (!order) redirect(`${base}?e=not-found`);
  const r = await moreConcepts(seat, seat.client, order,
    String(f.get("why") ?? ""));
  redirect(r.ok ? `${base}?r=more` : `${base}?e=${r.code}`);
}

/** One word to the account manager about the concepts (LEDGER 4rq). */
export async function sayAction(f: FormData) {
  const seat = await requireClientPerson();
  const job = String(f.get("job") ?? "");
  const order = await orderOfJob(seat, seat.client, job);
  const base = `/client/job/${encodeURIComponent(job)}/concepts`;
  if (!order) redirect(`${base}?e=not-found`);
  const r = await sayConcepts(seat, seat.client, order,
    String(f.get("text") ?? ""));
  redirect(r.ok ? `${base}?r=said#concept-chat`
    : `${base}?e=${r.code}#concept-chat`);
}
