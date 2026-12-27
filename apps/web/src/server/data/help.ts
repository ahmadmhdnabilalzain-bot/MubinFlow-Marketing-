// The help widget's act: the seat's own client only; an owner or a
// member may ask for help (LEDGER 4np).
import { loadServer } from "../load";
import type { Seat } from "../seat";
import { fileSupport } from "./support";
import { no, seatFor, yes, type Result } from "./common";

type Help = typeof import("../help");

/** Opens a ticket from the widget and files the same words for the
 * senior agent who answers (LEDGER 4er, 4qp). */
export async function helpRaise(seat: Seat, client: string,
  f: FormData): Promise<Result<object>> {
  const s = await seatFor(seat, client, ["client-owner", "client-member"]);
  if (!s.ok) return s;
  const r = await (await loadServer<Help>("help.ts")).raiseHelp(s.value,
    client, f);
  if (!r.ok) return no(r.code, r.message);
  const filed = await fileSupport(seat, client, {
    topic: f.get("kind") === "complaint" ? "complaint" : "other",
    message: String(f.get("words") ?? "").trim(),
    lang: f.get("lang") === "ar" ? "ar" : "en", ticket: r.ticket });
  return filed.ok ? yes({}) : no(filed.code, filed.message);
}
