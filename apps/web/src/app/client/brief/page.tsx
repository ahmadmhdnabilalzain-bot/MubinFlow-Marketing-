import { getTranslations } from "next-intl/server";
import { FileText, PencilLine } from "lucide-react";
import Link from "next/link";
import { Button, Card, CardHeader, EmptyState, Status }
  from "../../../components/app";
import { requireClientPerson } from "../../../server/seat";
import { briefOf } from "../../../server/data/mine-brief";
import { approveBrief } from "./actions";

/** The confirmed brief, read back in plain words (LEDGER 4qp). */
export default async function Brief({ searchParams }: {
  searchParams: Promise<Record<string, string | undefined>> }) {
  const seat = await requireClientPerson();
  const q = await searchParams;
  const t = await getTranslations("appBrief");
  const r = await briefOf(seat, seat.client);
  const v = r.ok ? r.value : null;
  const rows: [string, string[]][] = v ? [["make", v.make],
    ["pages", v.pages], ["languages", v.languages]] : [];
  return <div className={"app-scope rise mx-auto max-w-3xl px-4 pb-24 "
    + "pt-6 md:px-8"}>
    <h1 className="app-t-h1">{t("title")}</h1>
    <p className="app-t-lead mt-1">{t("lead")}</p>
    {q["e"] ? <p role="alert" className="app-t-small mt-3 text-app-bad">
      {t("err")}</p> : null}
    {!v || v.state === "none" ? <EmptyState className="mt-6"
      icon={<FileText size={20} />} title={t("noneTitle")} body={t("none")}
      action={<Button asChild variant="secondary"><Link href="/client/chat">
        {t("toChat")}</Link></Button>} /> : <div className="mt-6 grid gap-4">
      <Status tone={v.state === "approved" ? "ok" : v.state === "ready"
        ? "info" : "warn"}>{t(v.state)}</Status>
      {rows.map(([k, items]) => <Card key={k}>
        <CardHeader title={t(k)} level={2} />
        <ul className="grid gap-1.5">{items.map((x) => <li key={x} dir="auto"
          className="app-t-body">{x}</li>)}</ul></Card>)}
      <Card><CardHeader title={t("vision")} level={2} />
        <p dir="auto" className="app-t-body">{v.vision}</p></Card>
      {v.state === "ready" ? <div className="grid gap-2 sm:grid-cols-2">
        <form action={approveBrief}>
          <input type="hidden" name="list" value={v.list} />
          <Button type="submit" size="lg" block
          data-testid="approve">{t("approve")}</Button></form>
        <Button asChild variant="secondary" size="lg"><Link
          href="/client/chat"><PencilLine size={16} aria-hidden />
          {t("change")}</Link></Button></div> : null}
      {v.state === "drafting" ? <Button asChild variant="secondary"><Link
        href="/client/chat">{t("toChat")}</Link></Button> : null}
    </div>}
  </div>;
}
