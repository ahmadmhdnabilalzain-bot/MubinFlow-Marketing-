// Signing in with Supabase Auth: an email link and Google. Written
// from Supabase's own pages, read on 2026-12-06:
//   https://supabase.com/docs/reference/auth
//   https://supabase.com/docs/guides/auth/auth-email-passwordless
//   https://supabase.com/docs/guides/auth/social-login/auth-google
//   https://supabase.com/docs/guides/auth/sessions/pkce-flow
// Those pages show the client library, not the raw requests. What
// they do not say is NOT FOUND and is refused here, never guessed: the
// request that sends the link (its headers, its redirect field), the
// exchange of the code, and the Google address. Only the seam and the
// mapping of a verified person to the product's own records are built.
import type { MarketingSigner } from "@payroll/contract";

/** A person Supabase has verified: only an address and an id. */
export type Verified = { subject: string; email: string };

/** The provider, behind a seam so a test can script it. */
export interface AuthProvider {
  sendLink(email: string, redirectTo: string):
  Promise<{ ok: true } | { ok: false; message: string }>;
  /** Exchanges the code that came back for a verified person. */
  verify(code: string):
  Promise<{ ok: true; who: Verified } | { ok: false; message: string }>;
}

/** The product's own record of who this email is. Role and client come
 * from here, never from the token. */
export type Directory = (email: string) =>
Promise<{ signer: MarketingSigner; client: string | null } | null>;

const NOT_FOUND = "not found: Supabase's pages do not state this request";

/** The live provider: refuses what the pages do not state. */
export const supabaseProvider: AuthProvider = {
  sendLink: async () => ({ ok: false, message: NOT_FOUND }),
  verify: async () => ({ ok: false, message: NOT_FOUND }),
};

/** A verified person, as the product knows them, or no one. */
export async function personOf(who: Verified, dir: Directory) {
  const found = await dir(who.email.toLowerCase());
  return found ?? null;
}
