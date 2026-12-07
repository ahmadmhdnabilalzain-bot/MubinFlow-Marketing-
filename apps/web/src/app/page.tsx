import { redirect } from "next/navigation";
import { currentSeat } from "../server/seat";

/** The door: each person goes to their own side. */
export default async function Home() {
  const seat = await currentSeat();
  if (!seat) redirect("/sign-in");
  redirect(seat.reader === "operator" ? "/operator" : "/client");
}
