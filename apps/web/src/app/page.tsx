import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { withoutBase } from "../lib/base-path";
import { isOwnerSeat } from "../server/owner/access";
import { currentSeat } from "../server/seat";

/** The door: each person goes to their own side. */
export default async function Home() {
  const seat = await currentSeat();
  if (!seat) redirect("/sign-in");
  // a sign-in that ran out on a chat goes back to it (5bz)
  const back = seat.reader !== "operator"
    ? (await cookies()).get("mf_back")?.value : undefined;
  if (back && /^\/client\/[\w\-./?=&%:]*$/.test(withoutBase(back))) {
    redirect(withoutBase(back));
  }
  // the owner to the dashboard, the rest of the team to their queue
  redirect(seat.reader !== "operator" ? "/client"
    : isOwnerSeat(seat) ? "/owner" : "/team/queue");
}
