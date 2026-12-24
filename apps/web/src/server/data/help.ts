// The help widget's act: the seat's own client only; an owner or a
// member may ask for help (LEDGER 4np).
import { loadServer } from "../load";
import type { Seat } from "../seat";
import { no, seatFor, yes, type Result } from "./common";

type Help = typeof import("../help");

/** Opens a ticket from the widget. */
export async function helpRaise(seat: Seat, client: string,
  f: FormData): Promise<Result<object>> {
  const s = await seatFor(seat, client, ["client-owner", "client-member"]);
  if (!s.ok) return s;
  const r = await (await loadServer<Help>("help.ts")).raiseHelp(s.value,
    client, f);
  return r.ok ? yes({}) : no(r.code, r.message);
}
