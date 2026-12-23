"use server";
// The three buttons of the ads preview (LEDGER 4un, 4ry): approve an
// ad, ask for a change, approve the budget. Each is the signed-in
// client's own act, written through the host's one door; the page the
// client lands on says what happened. No act is taken for anyone else.
import { tooLong } from "@payroll/marketing-client-api/limits";

import { redirect } from "next/navigation";
import { withoutBase } from "../../../../lib/base-path";
import { requireClientPerson } from "../../../../server/seat";
import { adsDoor, type AdsAct } from "./door";

const text = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

async function act(f: FormData, said: string,
  a: (plan: string) => AdsAct | null) {
  const order = text(f, "order"), plan = text(f, "plan");
  const seat = await requireClientPerson();
  const here = withoutBase(`/ads-preview/${encodeURIComponent(order)}/`
    + encodeURIComponent(plan));
  // the ads and the money are the account owner's to answer, as the
  // posts are: a member is told so and nothing is written
  if (seat.signer.role !== "client-owner") redirect(`${here}?e=role`);
  const door = await adsDoor();
  const made = a(plan);
  const r = door && made ? await door.act({ client: seat.client,
    name: seat.signer.name }, order, made) : { ok: false as const };
  redirect(here + (r.ok ? `?r=${said}` : "?e=other"));
}

export async function approveAd(f: FormData) {
  return act(f, "ad", () => ({ kind: "approve-creative",
    creative: text(f, "creative") }));
}

export async function changeAd(f: FormData) {
  if (tooLong(text(f, "note"), "other")) {
    redirect(withoutBase(`/ads-preview/${encodeURIComponent(
      text(f, "order"))}/${encodeURIComponent(text(f, "plan"))}`)
      + "?e=too-long");
  }
  return act(f, "change", () => {
    const note = text(f, "note");
    return note ? { kind: "revise", creative: text(f, "creative"), note }
      : null;
  });
}

export async function approveBudget(f: FormData) {
  return act(f, "money", (plan) => ({ kind: "approve-money", plan,
    totalAed: Number(text(f, "total")) }));
}

const lines = (f: FormData, k: string) => text(f, k).split(/\r?\n/)
  .map((x) => x.trim()).filter(Boolean).slice(0, 60);

/** The client's own words for one ad, through the same checks as ours. */
export async function editAd(f: FormData) {
  const order = text(f, "order"), plan = text(f, "plan");
  const seat = await requireClientPerson();
  const here = withoutBase(`/ads-preview/${encodeURIComponent(order)}/`
    + encodeURIComponent(plan));
  if (seat.signer.role !== "client-owner") redirect(`${here}?e=role`);
  if ([...f.values()].some((v) => String(v).length > 6000)) {
    redirect(`${here}?e=too-long`);
  }
  const door = await adsDoor();
  const r = door ? await door.edit({ client: seat.client,
    name: seat.signer.name }, order, text(f, "creative"), {
    en: text(f, "en"), ar: text(f, "ar"),
    ...(f.has("headlines") ? { search: { keywords: lines(f, "keywords"),
      headlines: lines(f, "headlines"),
      descriptions: lines(f, "descriptions") } } : {}) })
    : { ok: false as const, why: "" };
  redirect(here + (r.ok ? "?r=edited"
    : `?e=edit&why=${encodeURIComponent(r.why.slice(0, 200))}`));
}
