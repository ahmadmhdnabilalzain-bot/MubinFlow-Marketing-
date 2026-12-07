// Signing in with Supabase Auth: an e-mail link, by the PKCE flow.
// Written from the provider's own published description of its Auth
// server (read 2026-12-07):
//   https://raw.githubusercontent.com/supabase/auth/master/openapi.yaml
// and the guides it points to:
//   https://supabase.com/docs/guides/auth/auth-email-passwordless
//   https://supabase.com/docs/guides/auth/sessions/pkce-flow
// What those pages show, and is built: `POST {project}/auth/v1/otp`
// with the address and a code challenge (method s256), the key in the
// `apikey` header (no word before it, never in an address); then
// `POST {project}/auth/v1/token?grant_type=pkce` with the code that
// came back and the verifier; the answer holds the person's id and
// address. What they do NOT show, and is refused here, never guessed:
// a field of `/otp` for the address the link returns to (so the
// project's own "Site URL" setting must be this application's
// `/auth/callback`), and the code challenge on `/authorize` (so
// Google's sign-in is not offered). The product's own records decide
// who a verified address is: role and client never come from the token.
import { createHash, randomBytes } from "node:crypto";
import type { MarketingSigner } from "@payroll/contract";

/** A person Supabase has verified: only an address and an id. */
export type Verified = { subject: string; email: string };

type Failed = { ok: false; message: string };

/** The provider, behind a seam so a test can script it. */
export interface AuthProvider {
  /** Sends the link; answers the verifier to keep until the code
   * comes back (in this browser only). */
  sendLink(email: string):
  Promise<{ ok: true; verifier: string } | Failed>;
  /** Exchanges the code that came back for a verified person. */
  verify(code: string, verifier: string):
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

const pkce = () => {
  const verifier = randomBytes(48).toString("base64url");
  return { verifier, challenge: createHash("sha256").update(verifier)
    .digest("base64url") };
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
    async sendLink(email) {
      const p = pkce();
      const r = await http({ method: "POST", url: `${base}/otp`, headers,
        body: JSON.stringify({ email, create_user: false,
          code_challenge: p.challenge, code_challenge_method: "s256" }) });
      return r.status === 200 ? { ok: true, verifier: p.verifier }
        : { ok: false, message: said(r.json, r.status) };
    },
    async verify(code, verifier) {
      const r = await http({ method: "POST",
        url: `${base}/token?grant_type=pkce`, headers,
        body: JSON.stringify({ auth_code: code,
          code_verifier: verifier }) });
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
