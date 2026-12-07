"use server";
import { redirect } from "next/navigation";
import { requireOperator } from "../../../server/seat";
import { signupWorld } from "../../../server/signup";

/** The operator says an order is paid by other means. */
export async function markPaid(form: FormData) {
  const seat = await requireOperator();
  const w = await signupWorld();
  await w.flow.markPaid(String(form.get("client") ?? ""),
    String(form.get("order") ?? ""), seat.signer.userId);
  redirect("/operator/orders");
}
