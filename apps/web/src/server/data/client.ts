// One client as the operator reads it: documents in the order of
// work, what waits, the runs, the looks, the cost and the trail.
import { marketingArabicGround } from "@payroll/engine/marketing";
import type { Seat } from "../seat";
import { seatFor, no, yes, type Result } from "./common";
import { documentFull, documentsOf, rowsOf } from "./docs";
import { looksOf, tasksOf } from "./runs";
import type { ClientView, DocFull } from "./types";
import { waitingFor } from "./waiting";

/** The operator's page of one client. */
export async function clientView(seat: Seat, client: string):
  Promise<Result<ClientView>> {
  if (seat.reader !== "operator") {
    return no("wrong-role", "Only the operator reads this view.");
  }
  const s = await seatFor(seat, client, ["operator"]);
  if (!s.ok) return s;
  const k = s.value;
  const [docs, runs, wait, profile, trail] = await Promise.all([
    documentsOf(k, client, "operator"), tasksOf(k, client),
    waitingFor(seat, client), k.ports.store.get(client, "profile", client),
    k.ports.audit.list(client)]);
  if (!docs.ok) return docs;
  if (!runs.ok) return runs;
  if (!wait.ok) return wait;
  const looks = await looksOf(k, client, runs.value.tasks);
  if (!looks.ok) return looks;
  const p = profile.ok ? profile.record : undefined;
  return yes({ client, nameEn: p?.names.en ?? client,
    nameAr: p?.names.ar ?? "", sector: p?.sector ?? "",
    documents: rowsOf(docs.value), waiting: wait.value,
    tasks: runs.value.tasks, looks: looks.value, cost: runs.value.cost,
    arabic: marketingArabicGround(p ?? {}),
    audit: (trail.ok ? trail.entries : []).slice(-40).map((e) => ({
      at: e.at, kind: e.kind, who: e.who.kind === "agent" ? e.who.agent
        : e.who.signer.name })) });
}

/** One document of a client as a page, for the seat's reader. */
export async function documentPage(seat: Seat, client: string,
  artifact: string, version: number): Promise<Result<DocFull>> {
  const s = await seatFor(seat, client);
  if (!s.ok) return s;
  return documentFull(s.value, client, seat.reader, artifact, version);
}
