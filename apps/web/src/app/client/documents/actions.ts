"use server";
// The client's two acts on their website documents. The tokens of what
// the page showed go with each, so a changed document is never signed.
import { heard } from "../../../server/heard";
import { redirect } from "next/navigation";
import { approveDocs, askChange } from "../../../server/client-docs";
import { requireClientPerson } from "../../../server/seat";

const PAGE = "/client/documents";
const shownIn = (form: FormData) => Object.fromEntries(
  [...form.entries()].filter(([k]) => k.startsWith("token:"))
    .map(([k, v]) => [k.slice(6), String(v)]));
const to = (r: { ok: boolean; code?: string }, done: string) =>
  `${PAGE}?${r.ok ? `r=${done}` : `e=${r.code ?? "not-ready"}`}`;

export async function approveDocuments(form: FormData) {
  const seat = await requireClientPerson();
  const r = await approveDocs(seat, seat.client,
    String(form.get("word") ?? ""), shownIn(form));
  redirect(to(r, "approved"));
}

export async function changeDocument(artifact: string, form: FormData) {
  const seat = await requireClientPerson();
  await heard(seat.client, "document", String(form.get("note") ?? ""));
  const r = await askChange(seat, seat.client, artifact,
    String(form.get("note") ?? ""), shownIn(form));
  redirect(to(r, "sent"));
}
