// The sign-in provider this process uses: Supabase when its address
// and publishable key are given, a scripted one (nothing is sent: the
// page shows the link) when MARKETING_AUTH=scripted, never in
// production, and none otherwise. The page says which.
import { randomUUID } from "node:crypto";
import type { AppConfig } from "./config";
import { supabaseProvider, type AuthProvider } from "./supabase";

export type Auth = { provider: AuthProvider; scripted: boolean };

type Slot = { sent: Map<string, { email: string; verifier: string }>;
  last: Map<string, string> };
const g = globalThis as unknown as { __mubinAuth?: Slot };
const slot = (): Slot => (g.__mubinAuth ??= { sent: new Map(),
  last: new Map() });

/** The scripted provider: a code made here, held until it is used. */
function scriptedProvider(): AuthProvider {
  const s = slot();
  return {
    async sendLink(email) {
      const code = randomUUID();
      const verifier = randomUUID() + randomUUID();
      s.sent.set(code, { email, verifier });
      s.last.set(email.toLowerCase(), `/auth/callback?code=${code}`);
      return { ok: true, verifier };
    },
    async verify(code, verifier) {
      const x = s.sent.get(code);
      s.sent.delete(code);
      return x && x.verifier === verifier ? { ok: true, who: {
        subject: `scripted-${x.email}`, email: x.email } }
        : { ok: false, message: "that link is not one that was sent" };
    },
  };
}

/** The link the scripted provider "sent" to an address, for the page. */
export const scriptedLink = (email: string) =>
  slot().last.get(email.toLowerCase());

export function authOf(c: AppConfig, env = process.env): Auth | null {
  if (env.MARKETING_AUTH === "scripted"
    && env.NODE_ENV !== "production") {
    return { provider: scriptedProvider(), scripted: true };
  }
  return c.supabase ? { provider: supabaseProvider(c.supabase),
    scripted: false } : null;
}
