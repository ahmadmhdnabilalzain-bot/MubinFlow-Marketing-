"use server";
// The owner's typed word on an order: one form per step. The word goes
// to the flow, which judges it; nothing here keeps it, and a form with
// no word signs nothing.
import { redirect } from "next/navigation";
import { requireOwner } from "../../../../server/owner/access";
import { signOrder } from "../../../../server/sign/orders";

export async function signStep(id: string, step: "brief" | "readback",
  form: FormData) {
  const seat = await requireOwner();
  const word = String(form.get("word") ?? "");
  const r = await signOrder(seat, id, step, word);
  const to = `/sign/orders/${encodeURIComponent(id)}`;
  redirect(r.ok ? `${to}?r=ok` : `${to}?e=${r.code}`);
}
