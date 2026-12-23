"use server";
import { randomUUID } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cookiePath } from "../../lib/base-path";
import { kit } from "../../server/host";
import { clientIp } from "../../server/rate-limit";
import { signupWait } from "../../server/signup-limits";
import { guardForm } from "../../server/spam-guard";
import { SESSION_COOKIE } from "../../server/seat";
import { signupWorld } from "../../server/signup";
import { signUpLanding } from "../../lib/start-route";
import { dropTyped, keepTyped } from "./typed";

const text = (f: FormData, k: string) => String(f.get(k) ?? "");
const back = (q: Record<string, string>) =>
  redirect(`/sign-up?${new URLSearchParams(q)}`);
/** The service chat the sign-up was started for, kept on every step. */
const keep = (form: FormData) => {
  const n = signUpLanding(text(form, "next"));
  return n ? { next: n } : {};
};

/** Step 1: send a code to the address. */
export async function sendCode(form: FormData) {
  const g = await guardForm(form, clientIp(await headers()), "sign-up");
  // a program is shown the next step, and no code is sent
  if (!g.ok && g.why === "bot") return back({ step: "code",
    proof: randomUUID(), ...keep(form) });
  if (!g.ok) return back({ error: "too-many", ...keep(form) });
  const w = await signupWorld();
  const email = text(form, "email");
  if (await signupWait("start", email, clientIp(await headers()))) {
    return back({ error: "too-many", ...keep(form) });
  }
  const r = await w.flow.start(email);
  if (!r.ok) back({ error: r.code, ...keep(form) });
  else back({ step: "code", proof: r.proof, ...keep(form) });
}

/** Step 2: read the code back. */
export async function checkCode(form: FormData) {
  const proof = text(form, "proof");
  const g = await guardForm(form, clientIp(await headers()), "sign-up");
  if (!g.ok) return back({ step: "code", proof,
    error: g.why === "bot" ? "code" : "too-many", ...keep(form) });
  const w = await signupWorld();
  if (await signupWait("check", proof, clientIp(await headers()))) {
    return back({ step: "code", proof, error: "too-many",
      ...keep(form) });
  }
  const r = await w.flow.confirm(proof, text(form, "code"));
  if (!r.ok) back({ step: "code", proof, error: r.code, ...keep(form) });
  else back({ step: "business", email: r.email, proof, ...keep(form) });
}

/** Step 3: the business, and the two acceptances. The client is made
 * in the Store; its owner is signed in by the host's own Identity. */
export async function finish(form: FormData) {
  const email = text(form, "email");
  await keepTyped({ business: text(form, "business"),
    mobile: text(form, "mobile") });
  const g = await guardForm(form, clientIp(await headers()), "sign-up");
  if (!g.ok) return back({ step: "business", email,
    proof: text(form, "proof"),
    error: g.why === "bot" ? "other" : "too-many", ...keep(form) });
  const w = await signupWorld();
  const ok = form.get("accept") === "on";
  const r = await w.flow.complete({ email, proof: text(form, "proof"),
    business: text(form, "business"), mobile: text(form, "mobile"),
    terms: ok ? text(form, "terms") : "",
    privacy: ok ? text(form, "privacy") : "" });
  if (!r.ok) return back({ step: "business", email,
    proof: text(form, "proof"), error: r.code, ...keep(form) });
  await dropTyped();
  await w.flow.startStudy(r.client);
  const owner = { ...r.owner, role: "client-owner" as const };
  // a client is opened for the walk once it has a profile; this is
  // tried now, and again when the business step is saved
  await (await kit()).prod?.openClient(r.client, owner);
  const s = (await kit()).signIn({ key: r.owner.userId, client: r.client,
    signer: { ...r.owner, role: "client-owner" } });
  if (!s.ok) return back({ step: "business", email,
    proof: text(form, "proof"), error: "other", ...keep(form) });
  (await cookies()).set(SESSION_COOKIE, s.session, { httpOnly: true,
    sameSite: "lax", secure: process.env.NODE_ENV === "production",
    path: cookiePath(), maxAge: 60 * 60 * 12 });
  redirect(signUpLanding(text(form, "next")) ?? `/checkout/${r.client}`);
}
