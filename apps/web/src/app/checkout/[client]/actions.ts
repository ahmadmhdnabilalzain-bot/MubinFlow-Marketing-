"use server";
import { redirect } from "next/navigation";
import { seatForClient } from "../../../server/signup-seat";
import { clientWorld } from "../../../server/signup";
import { chatRouteOf } from "../../../lib/service-chats";

const changedOf = (v: string) => v === "" || v === "new" ? undefined : v;

/** Chooses a tier for the period the client names (the day it starts
 * and its days) and goes to its order. */
export async function chooseTier(form: FormData) {
  const client = String(form.get("client") ?? "");
  await seatForClient(client);
  const w = await clientWorld();
  const service = String(form.get("service") ?? "") || undefined;
  // no order is made until it says which service it is for
  if (!service) {
    redirect(`/checkout/${client}?error=service-not-picked`);
  }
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
  // a service with no chat of its own: the client chat
  if (r.ok && r.job) redirect(chatRouteOf(service) || "/client/chat");
  redirect(`/checkout/${client}${r.ok ? "" : `?error=${r.code}`}`);
}

/** Opens the hosted payment page for the order. */
export async function startPayment(form: FormData) {
  const client = String(form.get("client") ?? "");
  await seatForClient(client);
  const w = await clientWorld();
  const r = await w.flow.pay(client, String(form.get("order") ?? ""),
    { success: `/invoices/${client}`, cancel: `/checkout/${client}` });
  if (!r.ok) redirect(`/checkout/${client}?error=${r.code}`);
  redirect(r.url);
}
