import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { Card, Frame } from "../../../components/signup/frame";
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
  return <Frame title={t("invoices.title")}
    lead={gate.ok ? t("invoices.open") : t("checkout.held")}>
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
