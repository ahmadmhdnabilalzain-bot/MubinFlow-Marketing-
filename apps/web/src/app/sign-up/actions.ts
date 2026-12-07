"use server";
import { redirect } from "next/navigation";
import { signupWorld } from "../../server/signup";

const text = (f: FormData, k: string) => String(f.get(k) ?? "");
const back = (q: Record<string, string>) =>
  redirect(`/sign-up?${new URLSearchParams(q)}`);

/** Step 1: send a code to the address. */
export async function sendCode(form: FormData) {
  const w = await signupWorld();
  const r = await w.flow.start(text(form, "email"));
  if (!r.ok) back({ error: r.message });
  else back({ step: "code", proof: r.proof });
}

/** Step 2: read the code back. */
export async function checkCode(form: FormData) {
  const w = await signupWorld();
  const proof = text(form, "proof");
  const r = await w.flow.confirm(proof, text(form, "code"));
  if (!r.ok) back({ step: "code", proof, error: r.message });
  else back({ step: "business", email: r.email });
}

/** Step 3: the business, and the two acceptances. */
export async function finish(form: FormData) {
  const w = await signupWorld();
  const email = text(form, "email");
  const ok = form.get("accept") === "on";
  const r = w.flow.complete({ email, business: text(form, "business"),
    terms: ok ? text(form, "terms") : "", privacy: ok
      ? text(form, "privacy") : "" });
  if (!r.ok) back({ step: "business", email, error: r.message });
  else redirect(`/checkout/${r.client.id}`);
}
