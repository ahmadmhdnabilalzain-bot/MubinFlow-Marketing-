// The e-mail one-time-code sign-in, as plain functions: the page's
// action and the API's token route both call these, so the two ways
// in cannot differ (LEDGER 4ft, 4qw: the e-mailed code is the only way
// in; a phone number is never one).
import type { MarketingSigner } from "@payroll/contract";
import { authOf } from "./auth";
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

/** Sends a code to a person the product knows; says the same to all
 * others, so it tells no one who is a client. */
export async function sendCode(email: string):
Promise<"ok" | "no-provider" | "bad-email" | "failed"> {
  const auth = authOf(config());
  if (!auth) return "no-provider";
  if (!EMAIL.test(email)) return "bad-email";
  if (await (await who())(email)) {
    const r = await auth.provider.sendCode(email);
    if (!r.ok) return "failed";
  }
  return "ok";
}

export type Opened =
  | { ok: true; session: string; signer: MarketingSigner;
    client: string | null }
  | { ok: false; error: "no-provider" | "bad-code" | "unknown-person"
    | "refused" };

/** Reads the code back, finds the proved address in the product's own
 * records and opens a session through the host's Identity. */
export async function openSession(email: string, code: string):
Promise<Opened> {
  const auth = authOf(config());
  if (!auth) return { ok: false, error: "no-provider" };
  if (!EMAIL.test(email) || !/^\d{6,8}$/.test(code)) {
    return { ok: false, error: "bad-code" };
  }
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
