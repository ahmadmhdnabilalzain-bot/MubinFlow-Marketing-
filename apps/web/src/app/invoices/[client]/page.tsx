import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { Card, Frame } from "../../../components/signup/frame";
import { Received } from "../../../components/signup/received";
import { heldMend } from "../../../lib/pay-mend";
import { clientWorld } from "../../../server/signup";
import { seatForClient } from "../../../server/signup-seat";
import { pageTitle } from "../../../lib/page-title";

export const generateMetadata = pageTitle("invoicesClient");

export default async function Invoices({ params }:
  { params: Promise<{ client: string }> }) {
  const { client } = await params;
  await seatForClient(client);
  const w = await clientWorld();
  const t = await getTranslations("signup");
  const mine = await w.book.invoices(client);
  const gate = await w.spend(client);
  // held money is here: its own sentence, never "not paid"
  const held = (await w.book.orders(client)).flatMap((o) =>
    o.held
      ? [{ id: o.id, why: o.held.why, href: heldMend(o) }] : []);
  return <Frame title={t("invoices.title")}
    {...held.length ? {}
      : { lead: gate.ok ? t("invoices.open") : t("checkout.held") }}>
    {held.map((h) => <Received key={h.id} why={h.why}
      href={h.href} />)}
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
