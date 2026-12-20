"use server";
// The owner's typed decision on a matter sent up by the last seat. One
// form per decision; the word and, for a reply, the two texts.
import { redirect } from "next/navigation";
import { requireOwner } from "../../../server/owner/access";
import { decideSupport } from "../../../server/decide/support";

const text = (f: FormData, k: string) => String(f.get(k) ?? "");

export async function decide(client: string, decision: string,
  form: FormData) {
  const seat = await requireOwner();
  const r = await decideSupport(seat, client, decision, {
    word: text(form, "word"), en: text(form, "en"), ar: text(form, "ar") });
  redirect(r.ok ? "/decide/support?r=ok" : `/decide/support?e=${r.code}`);
}
