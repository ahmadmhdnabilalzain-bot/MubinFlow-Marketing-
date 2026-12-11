// What the host gives the adapter, and the names of the secrets.
import type { Http } from "./http";

/** Names of the secrets a host must store (see the README). */
export const STORE_NAME = "telr-store-id";
export const AUTH_NAME = "telr-auth-key";
export const WEBHOOK_NAME = "telr-webhook-secret";

export type Mode = "test" | "live";

export type TelrOptions = {
  /** The store ID from the Telr dashboard; null when none is stored. */
  store: () => Promise<string | null>;
  /** The authentication key for the remote API, likewise. */
  authKey: () => Promise<string | null>;
  /** The secret key that signs transaction advice (the call-back). */
  webhookSecret: () => Promise<string | null>;
  /** `test` unless the host says `live` in so many words. */
  mode?: Mode;
  /** An https address Telr posts the advice to (port 443). */
  webhookUrl?: string;
  http?: Http;
};

/** The words a provider says are data: bounded, no control marks. */
export const tidy = (s: unknown, max = 300): string =>
  String(s ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").slice(0, max);

/** Removes every secret value from a sentence. */
export function scrub(s: string, secrets: Array<string | null>): string {
  return secrets.filter((v): v is string => !!v)
    .reduce((t, v) => t.split(v).join("[key]"), s);
}

export const asObj = (x: unknown): Record<string, unknown> =>
  x && typeof x === "object" ? x as Record<string, unknown> : {};
