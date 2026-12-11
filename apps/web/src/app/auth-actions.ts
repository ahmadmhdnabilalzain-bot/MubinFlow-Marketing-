"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cookiePath } from "../lib/base-path";
import { config, kit } from "../server/host";
import { PKCE_COOKIE, SESSION_COOKIE } from "../server/seat";
import { authOf } from "../server/auth";
import { loadServer } from "../server/load";
import type { directoryOf } from "../server/directory";

const cookieOptions = () => ({ httpOnly: true, sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production", path: cookiePath(),
  maxAge: 60 * 60 * 12 });

/** The development form: a person from the list, behind the flag. */
export async function devSignIn(form: FormData) {
  const c = config();
  if (!c.devSignIn || process.env.NODE_ENV === "production") {
    redirect("/sign-in?error=dev-off");
  }
  const k = await kit();
  const person = k.people().find((p) => p.key === form.get("person"));
  if (!person) redirect("/sign-in?error=unknown");
  const r = k.signIn(person);
  if (!r.ok) redirect("/sign-in?error=refused");
  (await cookies()).set(SESSION_COOKIE, r.session, cookieOptions());
  redirect("/");
}

/** Ends the session on the host and in the browser. */
export async function signOut() {
  const jar = await cookies();
  const s = jar.get(SESSION_COOKIE)?.value;
  if (s) (await kit()).signOut(s);
  jar.delete(SESSION_COOKIE);
  redirect("/sign-in");
}

/** Sends the sign-in link to a person the product knows. The page
 * answers the same whoever the address is, so it tells no one who is
 * a client. */
export async function sendSignInLink(form: FormData) {
  const auth = authOf(config());
  if (!auth) redirect("/sign-in?error=no-provider");
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  if (!/^[^@\s]{1,64}@[^@\s]{1,255}$/.test(email)) {
    redirect("/sign-in?error=bad-email");
  }
  const k = await kit();
  const { directoryOf: make } = await loadServer<{ directoryOf:
    typeof directoryOf }>("directory.ts");
  if (await make(k)(email)) {
    const r = await auth.provider.sendLink(email);
    if (!r.ok) redirect("/sign-in?error=link-failed");
    (await cookies()).set(PKCE_COOKIE, r.verifier, { httpOnly: true,
      sameSite: "lax", secure: process.env.NODE_ENV === "production",
      path: cookiePath("/auth"), maxAge: 600 });
  }
  const to = new URLSearchParams({ sent: "1" });
  if (auth.scripted) to.set("for", email);
  redirect(`/sign-in?${to}`);
}
