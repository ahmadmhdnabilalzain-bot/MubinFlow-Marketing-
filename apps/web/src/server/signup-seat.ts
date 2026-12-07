// Who may see a client's checkout and invoices: that client's own
// people and the operator. The seat comes from the Identity port by
// the session cookie, never from the address. A page sends no one in
// to look at another client's: it is "not found", as if it were not
// there.
import { notFound, redirect } from "next/navigation";
import { currentSeat, type Seat } from "./seat";

/** The seat for this client's page, or the sign-in page, or 404. */
export async function seatForClient(client: string): Promise<Seat> {
  const s = await currentSeat();
  if (!s) redirect("/sign-in");
  if (s.reader !== "operator" && s.client !== client) notFound();
  return s;
}

/** The seat for a data route (a file): null when there is none or it
 * is for another client; the caller answers 401 or 404. */
export async function seatOrNull(client: string):
Promise<{ seat: Seat | null; why: "none" | "other" | "ok" }> {
  const s = await currentSeat();
  if (!s) return { seat: null, why: "none" };
  if (s.reader !== "operator" && s.client !== client) {
    return { seat: null, why: "other" };
  }
  return { seat: s, why: "ok" };
}
