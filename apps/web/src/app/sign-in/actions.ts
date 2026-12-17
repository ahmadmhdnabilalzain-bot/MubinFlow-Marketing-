"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cookiePath } from "../../lib/base-path";
import { config, kit } from "../../server/host";
import { SESSION_COOKIE } from "../../server/seat";
import { authOf } from "../../server/auth";
import { loadServer } from "../../server/load";
import type { directoryOf } from "../../server/directory";

const EMAIL = /^[^@\s]{1,64}@[^@\s]{1,255}$/;
const emailOf = (f: FormData) =>
  String(f.get("email") ?? "").trim().toLowerCase();
const who = async () => {
  const { directoryOf: make } = await loadServer<{ directoryOf:
    typeof directoryOf }>("directory.ts");
  return make(await kit());
};

/** Sends a one-time code to a person the product knows. The page
 * answers the same whoever the address is, so it tells no one who is
 * a client. No link is ever sent (LEDGER 4ft). */
export async function sendSignInCode(form: FormData) {
  const auth = authOf(config());
  if (!auth) redirect("/sign-in?error=no-provider");
  const email = emailOf(form);
  if (!EMAIL.test(email)) redirect("/sign-in?error=bad-email");
  if (await (await who())(email)) {
    const r = await auth.provider.sendCode(email);
    if (!r.ok) redirect("/sign-in?error=code-failed");
  }
  redirect(`/sign-in?${new URLSearchParams({ sent: "1", for: email })}`);
}

/** Reads the code back, looks the proved address up in the product's
 * own records and opens a session through the host's Identity. */
export async function verifySignInCode(form: FormData) {
  const auth = authOf(config());
  if (!auth) redirect("/sign-in?error=no-provider");
  const email = emailOf(form);
  const code = String(form.get("code") ?? "").trim();
  const again = (error: string) => redirect(`/sign-in?${
    new URLSearchParams({ sent: "1", for: email, error })}`);
  if (!EMAIL.test(email) || !/^\d{6,8}$/.test(code)) again("bad-code");
  const v = await auth.provider.verifyCode(email, code);
  if (!v.ok) again("bad-code");
  const found = v.ok && await (await who())(v.who.email.toLowerCase());
  if (!found) again("unknown-person");
  const k = await kit();
  const s = found ? k.signIn({ key: found.signer.userId,
    signer: found.signer, client: found.client }) : null;
  if (!s || !s.ok) return again("refused");
  (await cookies()).set(SESSION_COOKIE, s.session, { httpOnly: true,
    sameSite: "lax", secure: process.env.NODE_ENV === "production",
    path: cookiePath(), maxAge: 60 * 60 * 12 });
  redirect("/");
}
