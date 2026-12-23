// The client's home: the loader reads, the view (screens/home) shows.
import { getLocale } from "next-intl/server";
import { home as homeOf, type Home } from "@payroll/marketing-client-api";
import { Refusal } from "../../components/refusal";
import { isLocale } from "../../i18n/config";
import { HomeView } from "../../screens/home/view";
import { readApi } from "../../server/api-call";
import { homeProps } from "../../server/screens/home";
import { requireClientPerson } from "../../server/seat";

export default async function ClientHome() {
  const seat = await requireClientPerson();
  const raw = await getLocale();
  const locale = isLocale(raw) ? raw : "en";
  const r = await readApi<Home>(homeOf, seat);
  if (!r.ok) return <Refusal code={r.code} message={r.message} />;
  return <HomeView {...await homeProps(seat, r.value, locale)} />;
}
