// Signing in with Supabase Auth: an e-mail address and a one-time
// code sent to it, never a link, no password (LEDGER 4ft). Written
// from the provider's own published description of its Auth server
// (read 2026-12-07):
//   https://raw.githubusercontent.com/supabase/auth/master/openapi.yaml
//   https://supabase.com/docs/guides/auth/auth-email-passwordless
// What those pages show, and is built: `POST {project}/auth/v1/otp`
// with the address only (no code challenge and no redirect, so the
// message carries the one-time code of the project's template, not a
// magic link), the key in the `apikey` header (no word before it,
// never in an address); then `POST {project}/auth/v1/verify` with
// type `email`, the address and the code; the answer holds the
// person's id and address. The project's own "Magic Link" e-mail
// template must show `{{ .Token }}` and no link. The product's own
// records decide who a verified address is: role and client never
// come from the token.
import type { MarketingSigner } from "@payroll/contract";

/** A person Supabase has verified: only an address and an id. */
export type Verified = { subject: string; email: string };

type Failed = { ok: false; message: string };

/** The provider, behind a seam so a test can script it. */
export interface AuthProvider {
  /** Sends the one-time code to the address. */
  sendCode(email: string): Promise<{ ok: true } | Failed>;
  /** Exchanges the code for a verified person. */
  verifyCode(email: string, code: string):
  Promise<{ ok: true; who: Verified } | Failed>;
}

/** The product's own record of who this email is. Role and client come
 * from here, never from the token. */
export type Directory = (email: string) =>
Promise<{ signer: MarketingSigner; client: string | null } | null>;

/** One request, as the seam takes it: the key is in `headers`. */
export type AuthRequest = { method: "POST"; url: string;
  headers: Record<string, string>; body: string };
export type AuthHttp = (r: AuthRequest) =>
Promise<{ status: number; json: unknown }>;

const fetchHttp: AuthHttp = async (r) => {
  const x = await fetch(r.url, { method: r.method, headers: r.headers,
    body: r.body, redirect: "error", signal: AbortSignal.timeout(15_000) });
  return { status: x.status, json: await x.json().catch(() => null) };
};

/** The provider's own words for a refusal, or ours, short. */
const said = (j: unknown, status: number): string => {
  const o = (j ?? {}) as Record<string, unknown>;
  const w = o.error_description ?? o.msg ?? o.message ?? o.error;
  return typeof w === "string" ? w.slice(0, 200)
    : `the provider answered ${status}`;
};

/** The live provider. The key goes in the `apikey` header only. */
export function supabaseProvider(o: { url: string; anonKey: string;
  http?: AuthHttp }): AuthProvider {
  const base = `${o.url.replace(/\/+$/, "")}/auth/v1`;
  const http = o.http ?? fetchHttp;
  const headers = { apikey: o.anonKey, "content-type": "application/json" };
  return {
    async sendCode(email) {
      const r = await http({ method: "POST", url: `${base}/otp`, headers,
        body: JSON.stringify({ email, create_user: false }) });
      return r.status === 200 ? { ok: true }
        : { ok: false, message: said(r.json, r.status) };
    },
    async verifyCode(email, code) {
      const r = await http({ method: "POST", url: `${base}/verify`,
        headers, body: JSON.stringify({ type: "email", email,
          token: code }) });
      const u = ((r.json ?? {}) as { user?: Record<string, unknown> }).user;
      if (r.status !== 200 || !u) return { ok: false,
        message: said(r.json, r.status) };
      // an address the provider has not confirmed is not a person
      if (typeof u.email !== "string" || typeof u.id !== "string"
        || typeof u.email_confirmed_at !== "string") {
        return { ok: false, message: "the provider gave no confirmed "
          + "address" };
      }
      return { ok: true, who: { subject: u.id, email: u.email } };
    },
  };
}

/** Google's sign-in through Supabase: not offered. The pages show the
 * address (`/authorize`) but not how the code challenge reaches it. */
export const GOOGLE_NOT_FOUND = "not found: Supabase's pages do not "
  + "state how the code challenge is sent to /authorize";

/** A verified person, as the product knows them, or no one. */
export async function personOf(who: Verified, dir: Directory) {
  const found = await dir(who.email.toLowerCase());
  return found ?? null;
}
