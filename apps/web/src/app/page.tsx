import { redirect } from "next/navigation";
import { isOwnerSeat } from "../server/owner/access";
import { currentSeat } from "../server/seat";

/** The door: each person goes to their own side. */
export default async function Home() {
  const seat = await currentSeat();
  if (!seat) redirect("/sign-in");
  // the owner to the dashboard, the rest of the team to their queue
  redirect(seat.reader !== "operator" ? "/client"
    : isOwnerSeat(seat) ? "/owner" : "/team/queue");
}
