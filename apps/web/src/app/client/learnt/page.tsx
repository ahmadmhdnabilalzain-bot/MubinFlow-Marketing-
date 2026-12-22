// The client's own list: what we have learnt about how they like
// things (LEDGER 4zh). Each line is theirs, and they may remove it.
import { getLocale } from "next-intl/server";
import { LearntView } from "../../../components/client/learnt-view";
import { Refusal } from "../../../components/refusal";
import { learntFor } from "../../../server/social-view";
import { requireClientPerson } from "../../../server/seat";
import { confirmLine, removeLearnt } from "./actions";

export default async function Learnt() {
  const seat = await requireClientPerson();
  const lang = (await getLocale()) === "ar" ? "ar" : "en";
  const r = await learntFor(seat, seat.client);
  if (!r.ok) return <Refusal code={r.code} message={r.message} />;
  return <LearntView learnt={r.value} l={lang} remove={removeLearnt}
    confirm={confirmLine} />;
}
