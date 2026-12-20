"use server";
// The owner's typed word on an order (LEDGER 4te): one form per step.
// The word goes to the flow, which judges it; nothing here keeps it.
import { redirect } from "next/navigation";
import { confirmSign } from "../../../../server/data/mine-order-confirm";
import { requireClientPerson } from "../../../../server/seat";

export async function signStep(id: string, step: "brief" | "readback",
  form: FormData) {
  const seat = await requireClientPerson();
  const word = String(form.get("word") ?? "");
  const r = await confirmSign(seat, seat.client, id, step, word);
  const to = `/client/orders/${encodeURIComponent(id)}`;
  redirect(r.ok ? `${to}?r=ok` : `${to}?e=${r.code}`);
}
