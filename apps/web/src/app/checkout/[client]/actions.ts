"use server";
import { redirect } from "next/navigation";
import { seatForClient } from "../../../server/signup-seat";
import { signupWorld } from "../../../server/signup";
import { chatRouteOf } from "../../../lib/service-chats";

const changedOf = (v: string) => v === "" || v === "new" ? undefined : v;

/** Chooses a tier for the period the client names (the day it starts
 * and its days) and goes to its order. */
export async function chooseTier(form: FormData) {
  const client = String(form.get("client") ?? "");
  await seatForClient(client);
  const w = await signupWorld();
  const service = String(form.get("service") ?? "") || undefined;
  const r = await w.flow.choose(client, String(form.get("tier") ?? ""),
    { start: String(form.get("start") ?? ""),
      days: Number(form.get("days")) }, service,
    // only a client that says it is changing that order's dates closes it
    changedOf(String(form.get("changes") ?? "")));
  // the pick opens the job and the client lands in its intake chat
  // the chat of the service picked, not the website's; a content
  // order files its form first (SOC-17), which the chat waits for
  if (r.ok && r.job && service === "organic-social") {
    redirect(`/start/social?order=${encodeURIComponent(r.order.id)}`);
  }
  // no service named: the client chat, which asks which one (4tz: a
  // call names its own service, none is guessed here)
  if (r.ok && r.job) redirect((service && chatRouteOf(service))
    || "/client/chat");
  redirect(`/checkout/${client}${r.ok ? "" : `?error=${r.code}`}`);
}

/** Opens the hosted payment page for the order. */
export async function startPayment(form: FormData) {
  const client = String(form.get("client") ?? "");
  await seatForClient(client);
  const w = await signupWorld();
  const r = await w.flow.pay(client, String(form.get("order") ?? ""),
    { success: `/invoices/${client}`, cancel: `/checkout/${client}` });
  if (!r.ok) redirect(`/checkout/${client}?error=${r.code}`);
  redirect(r.url);
}
