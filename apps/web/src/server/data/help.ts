// The help widget's act: the seat's own client only; an owner or a
// member may ask for help (LEDGER 4np).
import { loadServer } from "../load";
import type { Seat } from "../seat";
import { no, seatFor, yes, type Result } from "./common";

type Help = typeof import("../help");

/** Opens a ticket from the widget; says whether it offers the
 * assisted path. */
export async function helpRaise(seat: Seat, client: string,
  f: FormData): Promise<Result<{ offers: "assisted-path" | null }>> {
  const s = await seatFor(seat, client, ["client-owner", "client-member"]);
  if (!s.ok) return s;
  const r = await (await loadServer<Help>("help.ts")).raiseHelp(s.value,
    client, f);
  // LEDGER 4rz: nothing offers to sign in for the client
  return r.ok ? yes({ offers: null }) : no(r.code, r.message);
}
