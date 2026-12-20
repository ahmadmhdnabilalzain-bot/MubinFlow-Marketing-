"use server";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cookiePath } from "../../lib/base-path";
import { clientIp } from "../../server/rate-limit";
import { SESSION_COOKIE } from "../../server/seat";
import { cleanEmail, openSession, sendCode } from
  "../../server/sign-in-core";

const emailOf = (f: FormData) => cleanEmail(f.get("email"));

/** Sends a one-time code to a person the product knows. The page
 * answers the same whoever the address is, so it tells no one who is
 * a client. No link is ever sent (LEDGER 4ft). */
export async function sendSignInCode(form: FormData) {
  const email = emailOf(form);
  const r = await sendCode(email, clientIp(await headers()));
  if (r === "limited") redirect("/sign-in?error=too-many");
  if (r === "no-provider") redirect("/sign-in?error=no-provider");
  if (r === "bad-email") redirect("/sign-in?error=bad-email");
  if (r === "failed") redirect("/sign-in?error=code-failed");
  redirect(`/sign-in?${new URLSearchParams({ sent: "1", for: email })}`);
}

/** Reads the code back, looks the proved address up in the product's
 * own records and opens a session through the host's Identity. */
export async function verifySignInCode(form: FormData) {
  const email = emailOf(form);
  const code = String(form.get("code") ?? "").trim();
  const o = await openSession(email, code, clientIp(await headers()));
  if (!o.ok) {
    if (o.error === "limited") redirect("/sign-in?error=too-many");
    if (o.error === "no-provider") redirect("/sign-in?error=no-provider");
    redirect(`/sign-in?${new URLSearchParams({ sent: "1", for: email,
      error: o.error })}`);
  }
  (await cookies()).set(SESSION_COOKIE, o.session, { httpOnly: true,
    sameSite: "lax", secure: process.env.NODE_ENV === "production",
    path: cookiePath(), maxAge: 60 * 60 * 12 });
  redirect("/");
}
