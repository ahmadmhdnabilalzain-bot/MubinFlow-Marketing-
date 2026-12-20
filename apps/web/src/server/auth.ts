// The sign-in provider this process uses: Supabase when its address
// and publishable key are given, a scripted one (nothing is sent: the
// page shows the code) when MARKETING_AUTH=scripted, never in
// production, and none otherwise. The page says which.
import { randomInt, timingSafeEqual } from "node:crypto";
import type { AppConfig } from "./config";
import { supabaseProvider, type AuthProvider } from "./supabase";

export type Auth = { provider: AuthProvider; scripted: boolean };

/** A message the scripted provider would have sent: held here, never
 * sent. It carries the code and no link (LEDGER 4ft). */
export type Mail = { to: string; subject: string; body: string };
type Held = { code: string; tries: number; at: number };
type Slot = { held: Map<string, Held>; mail: Mail[] };
const g = globalThis as unknown as { __mubinAuth?: Slot };
const slot = (): Slot => (g.__mubinAuth ??= { held: new Map(),
  mail: [] });
const MAX_TRIES = 5;
/** A code works for ten minutes. */
export const CODE_MS = 10 * 60_000;
const same = (a: string, b: string) => a.length === b.length
  && timingSafeEqual(Buffer.from(a), Buffer.from(b));

/** The scripted provider: a 6-digit code made here, held until used. */
function scriptedProvider(): AuthProvider {
  const s = slot();
  return {
    async sendCode(email) {
      const key = email.toLowerCase();
      const code = String(randomInt(100_000, 1_000_000));
      s.held.set(key, { code, tries: 0, at: Date.now() });
      s.mail.push({ to: key, subject: "Your sign-in code",
        body: `Your sign-in code is ${code}. It works once.` });
      return { ok: true };
    },
    async verifyCode(email, code) {
      const key = email.toLowerCase();
      const h = s.held.get(key);
      if (h && Date.now() - h.at > CODE_MS) s.held.delete(key);
      if (!h || h.tries >= MAX_TRIES || Date.now() - h.at > CODE_MS) {
        return { ok: false, message: "ask for a new code" };
      }
      h.tries += 1;
      if (!same(h.code, code.trim())) {
        return { ok: false, message: "that code is not right" };
      }
      s.held.delete(key);
      return { ok: true, who: { subject: `scripted-${key}`,
        email: key } };
    },
  };
}

/** The messages the scripted provider holds, oldest first. */
export const scriptedMail = (): readonly Mail[] => slot().mail;

/** The latest code the scripted provider "sent" to an address, for
 * the page (development and the browser tests only). */
export const scriptedCode = (email: string) =>
  slot().held.get(email.toLowerCase())?.code;

export function authOf(c: AppConfig, env = process.env): Auth | null {
  if (env.MARKETING_AUTH === "scripted"
    && env.NODE_ENV !== "production") {
    return { provider: scriptedProvider(), scripted: true };
  }
  return c.supabase ? { provider: supabaseProvider(c.supabase),
    scripted: false } : null;
}
