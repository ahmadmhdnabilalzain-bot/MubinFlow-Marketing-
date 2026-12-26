import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { Card, Frame } from "../../../components/signup/frame";
import { Received } from "../../../components/signup/received";
import { signupWorld } from "../../../server/signup";
import { seatForClient } from "../../../server/signup-seat";
import { pageTitle } from "../../../lib/page-title";

export const generateMetadata = pageTitle("invoicesClient");

export default async function Invoices({ params }:
  { params: Promise<{ client: string }> }) {
  const { client } = await params;
  await seatForClient(client);
  const w = await signupWorld();
  const t = await getTranslations("signup");
  const mine = await w.book.invoices(client);
  const gate = await w.spend(client);
  // money is in and waits: that is what is said, not that work is unpaid
  const why = (await w.book.orders(client)).find((o) => o.held)?.held?.why;
  return <Frame title={t("invoices.title")}
    lead={gate.ok ? t("invoices.open") : why ? "" : t("checkout.held")}>
    {why ? <Received why={why} /> : null}
    <Card>{mine.length === 0 ? <p>{t("invoices.none")}</p>
      : <ul className="flex flex-col gap-2">{mine.map((i) =>
        <li key={i.number} className="flex justify-between text-sm">
          <span dir="ltr">{i.number} · {i.issuedOn}</span>
          <span><span dir="ltr">{w.showAed(i.grossFils)}</span> ·{" "}
            <Link className="underline" prefetch={false}
              href={`/invoices/${client}/${i.number}`}>
              {t("invoices.pdf")}</Link></span></li>)}</ul>}</Card>
  </Frame>;
}
