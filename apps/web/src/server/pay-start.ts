// With payments on, production never runs on the stand-in payment
// provider, which lets an order be marked paid with no money taken.
import { readFileSync } from "node:fs";
import { paymentsOn } from "./flags";

type Env = Record<string, string | undefined>;

export const NO_PAY_KEYS = "Payments are on and no payment keys are "
  + "set: set the payment keys, or switch MARKETING_PAYMENTS off.";

/** The stand-in would take the payments of a production start. */
export const standInRefused = (env: Env = process.env) =>
  env.NODE_ENV === "production" && paymentsOn(env);

/** Where the host's settings say payment keys are to be found. */
function keysNamed(env: Env): boolean {
  if (env.MARKETING_HOST !== "prod") {
    return !!(env.MARKETING_STRIPE_KEY_REF
      && env.MARKETING_STRIPE_WEBHOOK_REF);
  }
  try {
    const c = JSON.parse(readFileSync(env.MARKETING_HOST_CONFIG!, "utf8"));
    return c?.vendors?.stripe?.on === true;
  } catch { return false; }
}

/** Why the server must not start, or null. */
export const payStartRefusal = (env: Env = process.env) =>
  standInRefused(env) && env.MARKETING_SIGNUP === "scripted"
    && !keysNamed(env) ? NO_PAY_KEYS : null;

/** Stops the process: a thrown error would leave Next listening and
 * answering 500 to everything. */
export function stopIfPayRefused(env: Env = process.env) {
  const refusal = payStartRefusal(env);
  if (!refusal) return;
  console.error(refusal);
  process.exit(1);
}
