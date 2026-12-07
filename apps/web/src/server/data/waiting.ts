// What waits, and for whom: the queue service's own answer, read with
// the seat's session so that every rule it holds is kept.
import { services } from "../services";
import type { Seat } from "../seat";
import { no, yes, type Result } from "./common";
import type { Waiting } from "./types";

function whatOf(e: { kind: string; prepared: Record<string, unknown> }):
  string {
  const p = e.prepared;
  if (e.kind === "document") return `${p.artifact} v${p.version}`;
  if (e.kind === "action") return String(p.class ?? p.classId ?? "");
  return `${p.agent ?? ""}`;
}

/** The entries of one client's queue, or of all (operator only). */
export async function waitingFor(seat: Seat, client?: string):
  Promise<Result<(Waiting & { client: string })[]>> {
  const s = await services();
  const r = await s.queue.list({ session: seat.session,
    ...(client ? { client } : {}) });
  if (!r.ok) return no(r.code, r.message);
  const list = (r as unknown as { entries: any[] }).entries;
  return yes(list.map((e) => ({ client: e.client, kind: e.kind,
    id: e.id, for: e.for, what: whatOf(e), why: e.why.message })));
}
