import { getTranslations } from "next-intl/server";
import { Shell } from "../../components/shell";
import { Card } from "../../components/ui/card";
import { requireClientPerson } from "../../server/seat";

/** Part W2 builds the client's side here and under `/client/*`. */
export default async function ClientHome() {
  const seat = await requireClientPerson();
  const t = await getTranslations("client");
  return <Shell seat={seat} home="/client">
    <Card><h1 className="text-xl font-semibold">{t("soon")}</h1>
      <p className="mt-2 text-ink-2">{t("soonLead")}</p></Card>
  </Shell>;
}
