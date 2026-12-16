"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cookiePath } from "../lib/base-path";
import { config, kit } from "../server/host";
import { SESSION_COOKIE } from "../server/seat";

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
