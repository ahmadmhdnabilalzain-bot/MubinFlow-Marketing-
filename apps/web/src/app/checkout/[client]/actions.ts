"use server";
import { redirect } from "next/navigation";
import { signupWorld } from "../../../server/signup";

/** Chooses a tier for this month and goes to its order. */
export async function chooseTier(form: FormData) {
  const w = await signupWorld();
  const client = String(form.get("client") ?? "");
  const r = w.flow.choose(client, String(form.get("tier") ?? ""));
  const q = r.ok ? `?tier=${r.period.order.tier}`
    : `?error=${encodeURIComponent(r.message)}`;
  redirect(`/checkout/${client}${q}`);
}

/** Opens the hosted payment page for the order. */
export async function startPayment(form: FormData) {
  const w = await signupWorld();
  const client = String(form.get("client") ?? "");
  const period = String(form.get("period") ?? "");
  const r = await w.flow.pay(period, { success: `/invoices/${client}`,
    cancel: `/checkout/${client}` });
  if (!r.ok) {
    redirect(`/checkout/${client}?error=${encodeURIComponent(r.message)}`);
  }
  redirect(r.url);
}
