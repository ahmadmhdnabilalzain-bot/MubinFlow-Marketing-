"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cookiePath } from "../../lib/base-path";
import { kit } from "../../server/host";
import { SESSION_COOKIE } from "../../server/seat";
import { signupWorld } from "../../server/signup";

const text = (f: FormData, k: string) => String(f.get(k) ?? "");
const back = (q: Record<string, string>) =>
  redirect(`/sign-up?${new URLSearchParams(q)}`);

/** Step 1: send a code to the address. */
export async function sendCode(form: FormData) {
  const w = await signupWorld();
  const r = await w.flow.start(text(form, "email"));
  if (!r.ok) back({ error: r.code });
  else back({ step: "code", proof: r.proof });
}

/** Step 2: read the code back. */
export async function checkCode(form: FormData) {
  const w = await signupWorld();
  const proof = text(form, "proof");
  const r = await w.flow.confirm(proof, text(form, "code"));
  if (!r.ok) back({ step: "code", proof, error: r.code });
  else back({ step: "business", email: r.email });
}

/** Step 3: the business, and the two acceptances. The client is made
 * in the Store; its owner is signed in by the host's own Identity. */
export async function finish(form: FormData) {
  const w = await signupWorld();
  const email = text(form, "email");
  const ok = form.get("accept") === "on";
  const r = await w.flow.complete({ email,
    business: text(form, "business"), mobile: text(form, "mobile"),
    terms: ok ? text(form, "terms") : "",
    privacy: ok ? text(form, "privacy") : "" });
  if (!r.ok) return back({ step: "business", email, error: r.code });
  await w.flow.startStudy(r.client);
  const owner = { ...r.owner, role: "client-owner" as const };
  // a client is opened for the walk once it has a profile; this is
  // tried now, and again when the business step is saved
  await (await kit()).prod?.openClient(r.client, owner);
  const s = (await kit()).signIn({ key: r.owner.userId, client: r.client,
    signer: { ...r.owner, role: "client-owner" } });
  if (!s.ok) return back({ step: "business", email, error: "other" });
  (await cookies()).set(SESSION_COOKIE, s.session, { httpOnly: true,
    sameSite: "lax", secure: process.env.NODE_ENV === "production",
    path: cookiePath(), maxAge: 60 * 60 * 12 });
  redirect(`/checkout/${r.client}`);
}
