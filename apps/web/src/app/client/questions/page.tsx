import { redirect } from "next/navigation";
import { requireClientPerson } from "../../../server/seat";

/** The brief's section 13 is the agency's own working list, never a
 * form for the client (`LEDGER.md` 4br, 4le). What the client sets
 * is on the set-up screen, as choices. */
export default async function Questions() {
  await requireClientPerson();
  redirect("/client/setup");
}
