// What the business step held, kept for a short time in the person's
// own browser so a refusal does not empty it (never in the address).
import { cookies } from "next/headers";
import { cookiePath } from "../../lib/base-path";

const NAME = "mf_signup_typed";
export type Typed = { business: string; mobile: string };

/** A browser keeps about 4096 characters of a cookie. */
const KEPT = 3600;
const fits = (v: string) => encodeURIComponent(v).length <= KEPT / 2;

/** Each value is kept whole or not at all: an empty box is seen, a cut
 * name is not. */
export async function keepTyped(t: Typed) {
  (await cookies()).set(NAME, JSON.stringify({
    business: fits(t.business) ? t.business : "",
    mobile: fits(t.mobile) ? t.mobile : "" }), {
    httpOnly: true, sameSite: "lax", path: cookiePath(), maxAge: 600,
    secure: process.env.NODE_ENV === "production" });
}

export async function dropTyped() {
  (await cookies()).delete(NAME);
}

export async function typed(): Promise<Typed> {
  const raw = (await cookies()).get(NAME)?.value;
  try {
    const t = JSON.parse(raw ?? "{}") as Partial<Typed>;
    return { business: String(t.business ?? ""),
      mobile: String(t.mobile ?? "") };
  } catch { return { business: "", mobile: "" }; }
}
