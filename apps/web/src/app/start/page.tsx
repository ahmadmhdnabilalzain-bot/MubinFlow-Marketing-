import { redirect } from "next/navigation";
import { isOwnerSeat } from "../../server/owner/access";
import { currentSeat } from "../../server/seat";
import { startTarget } from "../../lib/start-route";

type Q = { lang?: string; next?: string; service?: string };

/** The Start button of the main site lands here: signed in goes to
 * the client area, anyone else to sign-up (language and `next` kept). */
export default async function Start({ searchParams }:
  { searchParams: Promise<Q> }) {
  const q = await searchParams;
  const seat = await currentSeat();
  const staff = seat?.reader === "operator";
  const owner = staff && isOwnerSeat(seat);
  redirect(startTarget({ signedIn: seat !== null, operator: owner,
    team: staff && !owner, lang: q.lang ?? null,
    next: q.next ?? null }));
}
