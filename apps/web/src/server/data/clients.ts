// The operator's list: every client, what waits for whom, the stage
// the work has reached, the last act and its hour.
import type { Seat } from "../seat";
import { kit } from "../host";
import { catalogue, no, STAGES, yes, type Result } from "./common";
import { documentsOf } from "./docs";
import type { ClientRow, Waiting } from "./types";
import { waitingFor } from "./waiting";

const rank = (stage: string) => STAGES.indexOf(stage);

async function rowFor(seat: Seat, client: string,
  waits: Waiting[]): Promise<ClientRow> {
  const k = await kit();
  const profile = await k.ports.store.get(client, "profile", client);
  const docs = await documentsOf(k, client, "operator");
  const list = docs.ok ? docs.value : [];
  const stage = list.map((d) => catalogue(d.envelope.artifact).stage)
    .reduce((a, b) => rank(b) > rank(a) ? b : a, "");
  const trail = await k.ports.audit.list(client);
  const last = trail.ok ? trail.entries.at(-1) : undefined;
  const p = profile.ok ? profile.record : undefined;
  return { client, nameEn: p?.names.en ?? client,
    nameAr: p?.names.ar ?? "", sector: p?.sector ?? "", stage,
    documents: list.length, waiting: waits,
    waitingFor: { client: waits.filter((w) => w.for === "client").length,
      operator: waits.filter((w) => w.for === "operator").length },
    lastAct: last ? { at: last.at, kind: last.kind,
      who: last.who.kind === "agent" ? last.who.agent
        : last.who.signer.name } : null };
}

/** Every client the operator may see. Only the operator asks. */
export async function listClients(seat: Seat):
  Promise<Result<ClientRow[]>> {
  if (seat.reader !== "operator") {
    return no("wrong-role", "Only the operator reads every client.");
  }
  const k = await kit();
  const ids = await k.ports.store.operatorViewClientIds();
  if (!ids.ok) return no(ids.code, ids.message);
  const queue = await waitingFor(seat);
  if (!queue.ok) return queue;
  const rows = await Promise.all(ids.clients.map((c) => rowFor(seat, c,
    queue.value.filter((w) => w.client === c))));
  return yes(rows);
}
