// Who may open the owner's dashboard (LEDGER 4ra): the owner, named
// by the environment (`MARKETING_OWNER_EMAILS`), never by the code.
// A client's person, the operator and a stranger all meet a page that
// does not exist.
import { notFound } from "next/navigation";
import { currentSeat, type Seat } from "../seat";
import { ownerEmails, ownerUserId } from "../directory";

/** True when the seat is an owner's: its signer was made by the
 * directory for one of the owner's addresses, and the address is still
 * on the list. */
export function isOwnerSeat(seat: Pick<Seat, "signer" | "client"> | null,
  env: Record<string, string | undefined> = process.env):
  boolean {
  if (!seat || seat.client !== null) return false;
  if (seat.signer.role !== "operator") return false;
  return ownerEmails(env).some((e) =>
    seat.signer.userId === ownerUserId(e));
}

/** The owner's seat, or the page that does not exist. */
export async function requireOwner(): Promise<Seat> {
  const seat = await currentSeat();
  if (!isOwnerSeat(seat)) notFound();
  return seat!;
}
