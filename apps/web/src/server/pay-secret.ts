// The secret of the scripted payment provider. A public default serves
// development and tests; in production an unset one is made at random.
import { randomBytes } from "node:crypto";

let made: string | null = null;

export function paySecret(env: Record<string, string | undefined>) {
  if (env.MARKETING_PAY_SECRET) return env.MARKETING_PAY_SECRET;
  if (env.NODE_ENV !== "production") return "scripted-secret";
  return made ??= randomBytes(32).toString("hex");
}
