"use server";
// The three buttons of the ads preview (LEDGER 4un, 4ry): approve an
// ad, ask for a change, approve the budget. Each is the signed-in
// client's own act, written through the host's one door; the page the
// client lands on says what happened. No act is taken for anyone else.
import { marketingCardRefusal } from "@payroll/marketing/marketing";
import { tooLong } from "@payroll/marketing-client-api/limits";

import { redirect } from "next/navigation";
import { withoutBase } from "../../../../lib/base-path";
import { requireClientPerson } from "../../../../server/seat";
import { adsDoor, type AdsAct } from "./door";
import { kit } from "../../../../server/host";
import { jobTalkShut } from "../../../../server/talk-shut";

const place = (order: string, plan: string) => withoutBase(
  `/ads-preview/${encodeURIComponent(order)}/`
  + encodeURIComponent(plan));

const text = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

/** The door's reasons that have a sentence of their own. */
const WHY: Record<string, string> = { changing: "changing",
  changed: "changed", "already made": "made" };

async function act(f: FormData, said: string,
  a: (plan: string) => AdsAct | null) {
  const order = text(f, "order"), plan = text(f, "plan");
  const seat = await requireClientPerson();
  const here = place(order, plan);
  // the ads and the money are the account owner's to answer, as the
  // posts are: a member is told so and nothing is written
  if (seat.signer.role !== "client-owner") redirect(`${here}?e=role`);
  const door = await adsDoor();
  const made = a(plan);
  // a new yes waits while a talk about the order is open
  if (made && made.kind !== "revise" && await jobTalkShut(
    (await kit()).ports.store, seat.client, order)) {
    redirect(`${here}?e=other`);
  }
  const r = door && made ? await door.act({ client: seat.client,
    name: seat.signer.name }, order, made)
    : { ok: false as const, why: "" };
  redirect(here + (r.ok ? `?r=${said}`
    : `?e=${WHY[r.why] ?? "other"}`));
}

export async function approveAd(f: FormData) {
  return act(f, "ad", () => ({ kind: "approve-creative",
    creative: text(f, "creative"), shown: text(f, "shown") }));
}

export async function changeAd(f: FormData) {
  if (tooLong(text(f, "note"), "other")) {
    redirect(withoutBase(`/ads-preview/${encodeURIComponent(
      text(f, "order"))}/${encodeURIComponent(text(f, "plan"))}`)
      + "?e=too-long");
  }
  if (marketingCardRefusal(text(f, "note"))) {
    redirect(withoutBase(`/ads-preview/${encodeURIComponent(
      text(f, "order"))}/${encodeURIComponent(text(f, "plan"))}`)
      + "?e=card");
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

/** Which of our own sentences says why the words were not taken. */
function editReason(why: string) {
  if (/claim|never/.test(why)) return "claim";
  if (/headlines|descriptions|keywords|long|characters/.test(why)) {
    return "length";
  }
  if (/already made/.test(why)) return "made";
  return /could not be checked/.test(why) ? "busy" : "other";
}

const lines = (f: FormData, k: string) => text(f, k).split(/\r?\n/)
  .map((x) => x.trim()).filter(Boolean);

/** The client's own words for one ad, through the same checks as ours. */
export async function editAd(f: FormData) {
  const order = text(f, "order"), here = place(order, text(f, "plan"));
  const seat = await requireClientPerson();
  if (seat.signer.role !== "client-owner") redirect(`${here}?e=role`);
  if ([...f.values()].some((v) => String(v).length > 6000)) {
    redirect(`${here}?e=too-long`);
  }
  if (marketingCardRefusal(...["en", "ar", "keywords", "headlines",
    "descriptions"].map((k) => text(f, k)))) redirect(`${here}?e=card`);
  const door = await adsDoor();
  const r = door ? await door.edit({ client: seat.client,
    name: seat.signer.name }, order, text(f, "creative"), {
    en: text(f, "en"), ar: text(f, "ar"),
    ...(f.has("headlines") ? { search: { keywords: lines(f, "keywords"),
      headlines: lines(f, "headlines"),
      descriptions: lines(f, "descriptions") } } : {}) })
    : { ok: false as const, why: "" };
  redirect(here + (r.ok ? "?r=edited"
    : `?e=edit&why=${editReason(r.why)}`));
}

/** What the client says happened: counted by the comment watch. */
export async function tellCause(f: FormData) {
  const order = text(f, "order"), here = place(order, text(f, "plan"));
  const seat = await requireClientPerson();
  if (seat.signer.role !== "client-owner") redirect(`${here}?e=role`);
  if (tooLong(text(f, "words"), "cause")) redirect(`${here}?e=too-long`);
  if (marketingCardRefusal(text(f, "words"))) redirect(`${here}?e=card`);
  const door = await adsDoor();
  const r = door ? await door.cause({ client: seat.client,
    name: seat.signer.name }, order, { about: text(f, "about"),
    words: text(f, "words") }) : { ok: false as const };
  redirect(here + (r.ok ? "?r=cause" : "?e=other"));
}

/** The account owner's own act: the paused ads may start again. */
export async function liftPause(f: FormData) {
  const order = text(f, "order"), here = place(order, text(f, "plan"));
  const seat = await requireClientPerson();
  if (seat.signer.role !== "client-owner") redirect(`${here}?e=role`);
  const door = await adsDoor();
  const r = door ? await door.lift({ client: seat.client,
    name: seat.signer.name }, order, text(f, "alarm"))
    : { ok: false as const };
  redirect(here + (r.ok ? "?r=lifted" : "?e=other"));
}
