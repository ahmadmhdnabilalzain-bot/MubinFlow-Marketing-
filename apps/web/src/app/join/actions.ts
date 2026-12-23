"use server";
// The talent sign-up steps (LEDGER 4wc): the e-mail code first, as in
// the client sign-up and with the same limits, then the form. No
// client, seat or session is made: it is a registration only.
import { marketingCardRefusal } from "@payroll/marketing/marketing";
import { randomUUID } from "node:crypto";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { clientIp } from "../../server/rate-limit";
import { signupWait } from "../../server/signup-limits";
import { guardForm } from "../../server/spam-guard";
import { signupWorld } from "../../server/signup";
import { saveTalent } from "../../server/talent";
import { checkTalent, type FileIn, type Kind, type Raw }
  from "../../lib/talent";
import { ACCOUNT_ROWS, SAMPLE_ROWS, SHOOT_OPTIONS, UGC_OPTIONS }
  from "../../lib/talent-options";

/** What a failed step hands back: the code, and what was typed. */
export type State = { error?: string; values?: Record<string, string>;
  /** Changes with each refusal: the form is made again from it. */
  at?: number };
const text = (f: FormData, k: string) => String(f.get(k) ?? "");
const kindOf = (f: FormData): Kind =>
  text(f, "kind") === "shooter" ? "shooter" : "creator";
const back = (kind: Kind, q: Record<string, string>) =>
  redirect(`/join/${kind}?${new URLSearchParams(q)}`);

async function fileOf(f: FormData, k: string): Promise<FileIn | null> {
  // a duck test: the server's File class is not always the global one
  const v = f.get(k) as unknown as Blob & { name?: string } | string | null;
  if (v === null || typeof v === "string" || v.size === 0) return null;
  return { name: v.name ?? k, bytes: new Uint8Array(await v.arrayBuffer()) };
}

async function rawOf(f: FormData, kind: Kind): Promise<Raw> {
  const accounts = Array.from({ length: ACCOUNT_ROWS }, (_, i) => ({
    platform: text(f, `acc-platform-${i}`), handle: text(f, `acc-handle-${i}`),
    followers: text(f, `acc-followers-${i}`),
    engagement: text(f, `acc-engagement-${i}`) }));
  const prices: Record<string, string> = {};
  for (const o of kind === "creator" ? UGC_OPTIONS : SHOOT_OPTIONS) {
    prices[o.id] = text(f, `price-${o.id}`);
  }
  const samples: Raw["samples"] = [];
  for (let i = 0; i < SAMPLE_ROWS; i++) {
    const file = await fileOf(f, `sample-${i}`);
    if (file) samples.push({ ...file, category: text(f, `cat-${i}`) });
  }
  return { name: text(f, "name"), age: text(f, "age"),
    nationality: text(f, "nationality"), languages: text(f, "languages"),
    availability: text(f, "availability"), line: text(f, "line"),
    city: text(f, "city"), emirate: text(f, "emirate"),
    postcode: text(f, "postcode"), iban: text(f, "iban"), accounts, prices,
    permit: await fileOf(f, "permit"), samples,
    consent: f.get("consent") === "on" };
}

/** Step 1: send a code to the address. */
export async function sendCode(form: FormData) {
  const kind = kindOf(form);
  const g = await guardForm(form, clientIp(await headers()), "join");
  // a program is shown the next step, and no code is sent
  if (!g.ok && g.why === "bot") return back(kind, { step: "code",
    proof: randomUUID() });
  if (!g.ok) return back(kind, { error: "too-many" });
  const w = await signupWorld();
  const email = text(form, "email");
  if (await signupWait("start", email, clientIp(await headers()))) {
    return back(kind, { error: "too-many" });
  }
  const r = await w.flow.start(email);
  if (!r.ok) back(kind, { error: "email" });
  else back(kind, { step: "code", proof: r.proof });
}

/** Step 2: read the code back. */
export async function checkCode(form: FormData) {
  const kind = kindOf(form);
  const proof = text(form, "proof");
  const g = await guardForm(form, clientIp(await headers()), "join");
  if (!g.ok) return back(kind, { step: "code", proof,
    error: g.why === "bot" ? "code" : "too-many" });
  const w = await signupWorld();
  if (await signupWait("check", proof, clientIp(await headers()))) {
    return back(kind, { step: "code", proof, error: "too-many" });
  }
  const r = await w.flow.confirm(proof, text(form, "code"));
  if (!r.ok) back(kind, { step: "code", proof, error: "code" });
  else back(kind, { step: "form", email: r.email, proof });
}

/** What was typed, except files and the IBAN (which is never shown
 * back), to put back after a refusal. */
const KEEP_OUT = ["kind", "email", "proof", "iban"];
const typed = (f: FormData) => Object.fromEntries([...f.entries()]
  .filter(([k, v]) => typeof v === "string" && !KEEP_OUT.includes(k))
) as Record<string, string>;

/** Step 3: the form. The proof is spent only when the form is whole;
 * a refusal gives back the words typed. */
export async function submit(_prev: State, form: FormData):
Promise<State> {
  const kind = kindOf(form);
  const g = await guardForm(form, clientIp(await headers()), "join");
  if (!g.ok) return g.why === "bot" ? back(kind, { error: "proof" })
    : back(kind, { error: "too-many" });
  const w = await signupWorld();
  // a card number: nothing typed is kept or given back
  if (marketingCardRefusal(text(form, "availability"), text(form, "line"),
    text(form, "name"))) return back(kind, { error: "card" });
  const email = text(form, "email");
  const proof = text(form, "proof");
  if (!w.flow.proved(proof, email)) return back(kind, { error: "proof" });
  const c = checkTalent(kind, await rawOf(form, kind));
  if (!c.ok) return { error: c.code, values: typed(form), at: Date.now() };
  if (!w.flow.claim(proof, email)) return back(kind, { error: "proof" });
  const saved = await saveTalent(kind, email, c.draft);
  if (!saved.ok) return { error: "other", values: typed(form), at: Date.now() };
  redirect("/join/thanks");
}
