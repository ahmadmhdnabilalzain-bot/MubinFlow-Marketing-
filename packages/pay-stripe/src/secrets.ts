// Which provider the host uses: Stripe when its two secrets are
// stored (opened through the Secrets port, for an adapter that holds
// the purpose `payment-provider`), the scripted one otherwise.
import type {
  MarketingAdapterCapability, MarketingSecrets,
} from "@payroll/marketing/marketing";
import type { PayPort } from "@payroll/marketing-signup";
import { stripePay, type Http } from "./index";
import { closedPort, launchGated } from "./launch-gate";

/** The purpose both secrets are sealed under. */
export const PURPOSE = "payment-provider";

export type StripeSecrets = {
  secrets: MarketingSecrets; adapter: MarketingAdapterCapability;
  /** The client slug the operator sealed the two secrets under. */
  holder: string; keyRef?: string | undefined;
  webhookRef?: string | undefined;
};

async function open(s: StripeSecrets, ref: string | undefined):
Promise<string | null> {
  if (!ref) return null;
  try {
    const r = await s.secrets.open(s.holder, ref, s.adapter);
    return r.ok && r.value ? r.value : null;
  } catch {
    // a secret that cannot be read is a secret we do not have
    console.error("payment secret could not be read");
    return null;
  }
}

/** The chosen provider and its name, for a page to say. */
export async function choosePay(s: StripeSecrets, scripted: PayPort,
  http?: Http): Promise<{ port: PayPort; name: "stripe" | "scripted" }> {
  const [key, hook] = await Promise.all([open(s, s.keyRef),
    open(s, s.webhookRef)]);
  if (!key || !hook) return { port: scripted, name: "scripted" };
  const port = stripePay({
    key: () => open(s, s.keyRef), webhookSecret: () => open(s, s.webhookRef),
    ...(http ? { http } : {}) });
  return { name: "stripe", port: launchGated(key, port) };
}

/** `none`: no money can be taken here. */
export type PayChoice = { port: PayPort;
  name: "stripe" | "scripted" | "none" };

/** The one rule of who may take money: in production, Stripe or
 * nothing; the test provider is never reachable there. Every host and
 * application passes its choice through this:
 * `const chosen = livePayOnly(await choosePay(...), process.env)`. */
export function livePayOnly(chosen: PayChoice,
  env: Record<string, string | undefined>): PayChoice {
  if (chosen.name === "stripe" || env["NODE_ENV"] !== "production") {
    return chosen;
  }
  return { port: closedPort, name: "none" };
}
