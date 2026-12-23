// Who may work the team's queue: a member of the agency (operator or
// owner, both named by the environment), never a client's person. Any
// other signed-in person meets a page that does not exist.
import { notFound } from "next/navigation";
import { isOwnerSeat } from "../owner/access";
import { requireSeat, type Seat } from "../seat";

export const isTeamSeat = (s: Pick<Seat, "signer" | "client"> | null):
  boolean => s !== null && s.client === null
  && s.signer.role === "operator";

export type TeamPerson = { id: string; name: string; owner: boolean };

/** The person's name on the queue: their address, as the directory
 * made their user id from it. */
export const personOf = (s: Seat): TeamPerson => ({ id: s.signer.userId,
  name: s.signer.userId.replace(/^(operator|owner-dashboard)-/, ""),
  owner: isOwnerSeat(s) });

export async function requireTeam(): Promise<Seat> {
  const seat = await requireSeat();
  if (!isTeamSeat(seat)) notFound();
  return seat;
}
