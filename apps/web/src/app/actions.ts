"use server";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { isLocale, LOCALE_COOKIE } from "../i18n/config";
import { cookiePath, withoutBase } from "../lib/base-path";
import { safePath } from "../lib/safe-path";

/** Sets the language and returns to where the person was. */
export async function setLocale(form: FormData) {
  const v = form.get("locale");
  if (isLocale(v)) {
    (await cookies()).set(LOCALE_COOKIE, v, { path: cookiePath(),
      sameSite: "lax", maxAge: 60 * 60 * 24 * 365 });
  }
  const ref = (await headers()).get("referer");
  let back = "/";
  try { if (ref) { const u = new URL(ref); back = u.pathname + u.search; } }
  catch { /* keep "/" */ }
  redirect(safePath(withoutBase(back)));
}
