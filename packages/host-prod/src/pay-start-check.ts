// A production host with payments on starts only when Stripe can take
// the money. When that is, is the web server's own rule
// (apps/web/src/server/pay-start.ts), shared, not written again. What
// is missing is said by the name of its setting, never by a value.
import { scriptedPay } from "@payroll/marketing-signup";
import {
  NO_PAY_KEYS, standInRefused,
} from "../../../apps/web/src/server/pay-start";
import type { ProdHost } from "./build";
import type { HostConfig } from "./config";

type Env = Record<string, string | undefined>;

const SLOTS = ["keySecret", "webhookSecret"] as const;

/** What the configuration and the environment leave out. */
function missing(c: HostConfig, env: Env): string[] {
  const s = c.vendors.stripe;
  if (!s.on) return ["vendors.stripe.on is off in MARKETING_HOST_CONFIG"];
  return SLOTS.flatMap((slot) => {
    const name = s[slot];
    if (!name) return [`vendors.stripe.${slot} is not named`];
    const variable = c.secrets[name];
    if (!variable) return [`secrets.${name} names no variable`];
    return env[variable] ? [] : [`${variable} is not set`];
  });
}

/** Why the host must not start, from its settings alone, or null. */
export function hostPayRefusal(c: HostConfig, env: Env): string | null {
  if (!standInRefused(env)) return null;
  const gone = missing(c, env);
  return gone.length ? `${NO_PAY_KEYS} Missing: ${gone.join("; ")}.` : null;
}

/** The same, once the host stands: the named secrets must open. */
export async function hostPayOpenRefusal(h: Pick<ProdHost, "config"
  | "vendors">, env: Env): Promise<string | null> {
  if (!standInRefused(env)) return null;
  if ((await h.vendors.pay(scriptedPay().port)).name === "stripe") {
    return null;
  }
  const named = SLOTS.map((slot) => h.config.secrets[
    h.config.vendors.stripe[slot] ?? ""] ?? `vendors.stripe.${slot}`);
  return hostPayRefusal(h.config, env) ?? `${NO_PAY_KEYS} The secrets in ${
    named.join(" and ")} do not both open.`;
}
