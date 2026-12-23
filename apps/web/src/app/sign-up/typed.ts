// What the business step held, kept for a short time in the person's
// own browser so a refusal does not empty it (never in the address).
import { cookies } from "next/headers";
import { cookiePath } from "../../lib/base-path";

const NAME = "mf_signup_typed";
export type Typed = { business: string; mobile: string };

export async function keepTyped(t: Typed) {
  (await cookies()).set(NAME, JSON.stringify({
    business: t.business.slice(0, 200), mobile: t.mobile.slice(0, 40) }), {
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
