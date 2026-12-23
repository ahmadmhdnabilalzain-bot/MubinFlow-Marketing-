// The client's one profile (LEDGER 4zq): what we know, where it came
// from, and their right to change or remove it.
import { getLocale } from "next-intl/server";
import { ProfileView } from "../../../components/client/profile-view";
import { Refusal } from "../../../components/refusal";
import { profileFor } from "../../../server/profile-view";
import { requireClientPerson } from "../../../server/seat";
import {
  addLine, changeLine, confirmLine, removeDocument, removeLine,
} from "./actions";

export default async function Profile({ searchParams }: {
  searchParams?: Promise<{ e?: string }> } = {}) {
  const q = await searchParams;
  const seat = await requireClientPerson();
  const lang = (await getLocale()) === "ar" ? "ar" : "en";
  const r = await profileFor(seat, seat.client);
  if (!r.ok) return <Refusal code={r.code} message={r.message} />;
  return <>{q?.e ? <Refusal code={q.e} message="" /> : null}
    <ProfileView profile={r.value} l={lang} remove={removeLine}
      confirm={confirmLine} change={changeLine} add={addLine}
      removeDocument={removeDocument} /></>;
}
