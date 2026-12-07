"use server";
import { notFound, redirect } from "next/navigation";
import { signupWorld } from "../../../../server/signup";
import { seatForClient } from "../../../../server/signup-seat";

/** The scripted provider calls back, signed, then sends the person
 * to where the order says. The call-back goes through the same
 * handler the provider's real one would. */
export async function settle(form: FormData) {
  const w = await signupWorld();
  const session = String(form.get("session") ?? "");
  const input = w.pending.get(session);
  if (!input) notFound();
  await seatForClient(input.client);
  const failed = form.get("result") === "failed";
  const c = w.callPending({ id: `evt-${session}-${failed ? "f" : "p"}`,
    kind: failed ? "failed" : "paid", session, client: input.client,
    period: input.period, amount: input.amount, currency: "AED" });
  await w.callback(c.body, c.signature);
  redirect(failed ? input.cancelUrl : input.successUrl);
}
