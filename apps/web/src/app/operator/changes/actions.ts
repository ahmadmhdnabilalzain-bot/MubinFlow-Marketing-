"use server";
import { redirect } from "next/navigation";
import { setChangeOrderPrice } from "../../../server/data/change-orders";
import { requireOperator } from "../../../server/seat";

/** The owner sets the price of one change order. */
export async function setPrice(form: FormData) {
  const seat = await requireOperator();
  const r = await setChangeOrderPrice(seat,
    String(form.get("client") ?? ""), String(form.get("job") ?? ""),
    Number(form.get("n")), String(form.get("price") ?? ""));
  redirect(r.ok ? "/operator/changes" : `/operator/changes?e=${
    encodeURIComponent(r.code ?? "other")}&m=${encodeURIComponent(
    String(r.message ?? "").slice(0, 200))}`);
}
