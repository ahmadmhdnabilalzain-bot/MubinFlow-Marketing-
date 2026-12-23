// The e-mail one-time-code sign-in, as plain functions: the page's
// action and the API's token route both call these, so the two ways
// in cannot differ (LEDGER 4ft, 4qw: the e-mailed code is the only way
// in; a phone number is never one).
import type { MarketingSigner } from "@payroll/contract";
import { authOf, type Auth } from "./auth";
import { tries } from "./limit-store";
import { config, kit } from "./host";
import { loadServer } from "./load";
import type { directoryOf } from "./directory";

export const EMAIL = /^[^@\s]{1,64}@[^@\s]{1,255}$/;
export const cleanEmail = (s: unknown) =>
  String(s ?? "").trim().toLowerCase();

const who = async () => {
  const { directoryOf: make } = await loadServer<{ directoryOf:
    typeof directoryOf }>("directory.ts");
  return make(await kit());
};

/** Who the product's records say an address is now, or null. */
export const personOf = async (email: string) => (await who())(email);

const MIN = 60_000;
/** Tries counted before the address is looked up, so a known and an
 * unknown address are answered alike: at most 5 codes for an address
 * and 20 for a caller in ten minutes, and 10 codes read back for an
 * address and 30 for a caller. */
const within = async (kind: "send" | "verify", email: string,
  ip: string) => Math.max(
  await tries(`${kind}:e:${email}`, kind === "send" ? 5 : 10, 10 * MIN),
  await tries(`${kind}:i:${ip}`, kind === "send" ? 20 : 30, 10 * MIN));

/** Sends a code to a person the product knows; says the same to all
 * others, so it tells no one who is a client. */
export const sendCode = (email: string, ip = "local") =>
  sendWith(authOf(config()), email, ip);

/** The mail is sent in the background: a known and an unknown address
 * are answered in the same time, so the time tells no one who is a
 * client. A failed send is the provider's to say, not ours to tell. */
export async function sendWith(auth: Auth | null, email: string,
  ip = "local"):
Promise<"ok" | "no-provider" | "bad-email" | { limited: number }> {
  if (!auth) return "no-provider";
  if (!EMAIL.test(email)) return "bad-email";
  const late = await within("send", email, ip);
  if (late) return { limited: late };
  if (await (await who())(email)) {
    void auth.provider.sendCode(email).catch(() => undefined);
  }
  return "ok";
}

export type Opened =
  | { ok: true; session: string; signer: MarketingSigner;
    client: string | null }
  | { ok: false; error: "no-provider" | "bad-code" | "unknown-person"
    | "refused" | "limited"; retryAfter?: number };

/** Reads the code back, finds the proved address in the product's own
 * records and opens a session through the host's Identity. */
export async function openSession(email: string, code: string,
  ip = "local"): Promise<Opened> {
  const auth = authOf(config());
  if (!auth) return { ok: false, error: "no-provider" };
  if (!EMAIL.test(email) || !/^\d{6,8}$/.test(code)) {
    return { ok: false, error: "bad-code" };
  }
  const late = await within("verify", email, ip);
  if (late) return { ok: false, error: "limited", retryAfter: late };
  const v = await auth.provider.verifyCode(email, code);
  if (!v.ok) return { ok: false, error: "bad-code" };
  const found = await (await who())(v.who.email.toLowerCase());
  if (!found) return { ok: false, error: "unknown-person" };
  const s = (await kit()).signIn({ key: found.signer.userId,
    signer: found.signer, client: found.client });
  if (!s.ok) return { ok: false, error: "refused" };
  return { ok: true, session: s.session, signer: found.signer,
    client: found.client };
}
