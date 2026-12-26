import { getTranslations } from "next-intl/server";
import { ShieldCheck } from "lucide-react";
import { Button, Card, CardHeader, EmptyState, Field, Input, Status }
  from "../../../../components/app";
import { Shell } from "../../../../components/shell";
import { appLine } from "../../../../lib/app-lines";
import { requireOwner } from "../../../../server/owner/access";
import { ownerOrder } from "../../../../server/sign/orders";
import { notFound } from "next/navigation";
import { getLocale } from "next-intl/server";
import { signStep } from "./actions";

export const dynamic = "force-dynamic";

/** What the owner confirms on this order: the brief, then the page we
 * read back, each with the typed confirming word (LEDGER 4te). */
export default async function SignOrder({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | undefined>> }) {
  const seat = await requireOwner();
  const { id } = await params;
  const q = await searchParams;
  const t = await getTranslations("orderConfirm");
  const arabicUi = (await getLocale()) === "ar";
  const r = await ownerOrder(seat, id);
  if (!r.ok && r.code === "not-yours") {
    return <Shell kit seat={seat} home="/sign/orders"><p role="alert"
      data-testid="not-yours" className={"app-scope app-t-body mx-auto "
      + "max-w-3xl px-4 pt-6 text-app-bad md:px-8"}>
      {appLine("app-setup", "orderNotOurs", arabicUi ? "ar" : "en")}
    </p></Shell>;
  }
  if (!r.ok) notFound();
  const v = r.value;
  const step = v.next === "sign-brief" ? "brief" as const
    : v.next === "confirm-readback" ? "readback" as const : null;
  const page = v.readBack ? (v.readBack.lang === "ar" ? v.readBack.ar
    : v.readBack.en) : "";
  return <Shell kit seat={seat} home="/sign/orders"><div
    data-testid="order-confirm" className={"app-scope rise mx-auto "
    + "max-w-3xl px-4 pb-24 pt-6 md:px-8"}>
    <h1 className="app-t-h1">{t("title")}</h1>
    <p className="app-t-lead mt-1">{t(`lead.${v.next}`)}</p>
    {q["e"] ? <p role="alert" className="app-t-small mt-3 text-app-bad">
      {t(q["e"] === "wrong-word" ? "errWord" : "errNotReady")}</p> : null}
    {q["r"] === "ok" ? <Status tone="ok">{t("done")}</Status> : null}
    {v.next === "sign-brief" && v.brief ? <Card className="mt-6">
      <CardHeader title={t("briefTitle", { version: v.brief.version })} />
      <p className="app-t-body">{t("briefBody")}</p>
      <h2 className="app-t-label mt-4">{t("changes")}</h2>
      <ol className="mt-1 grid gap-1.5" data-testid="brief-changes">
        {v.brief.changes.map((c) => <li key={c.n} dir="auto"
          className="app-t-small">{c.n}. {c.said}</li>)}</ol>
      <h2 className="app-t-label mt-4">{t("fullBrief")}</h2>
      {arabicUi && v.brief.ar ? <>
        <div dir="rtl" tabIndex={0} data-testid="brief-text" className={
          "app-t-small mt-1 max-h-96 overflow-auto whitespace-pre-wrap "
          + "rounded-app-control p-3 shadow-app-ring-strong"}>
          {v.brief.ar.text}</div></>
        : arabicUi ? <p className="mt-1"
          data-testid="brief-ar-pending" />
        : <>
          <p className="app-t-small">{t("inEnglish")}</p>
          <div dir="ltr" tabIndex={0} data-testid="brief-text" className={
            "app-t-small mt-1 max-h-96 overflow-auto whitespace-pre-wrap "
            + "rounded-app-control p-3 shadow-app-ring-strong"}>
            {v.brief.text}</div></>}
      {v.brief.open.length > 0 ? <><h2 className="app-t-label mt-4">
        {t("open")}</h2><ul className="mt-1 grid gap-1.5">
        {v.brief.open.map((o) => <li key={o} dir="auto"
          className="app-t-small">{o}</li>)}</ul></> : null}
    </Card> : null}
    {v.next === "confirm-readback" ? <Card className="mt-6">
      <CardHeader title={t("pageTitle")} />
      <div dir="auto" className="app-t-body whitespace-pre-line"
        data-testid="readback-page">{page}</div></Card> : null}
    {step === null ? <EmptyState className="mt-6"
      icon={<ShieldCheck size={20} />} title={t(`empty.${v.next}.title`)}
      body={t(`empty.${v.next}.body`)} /> : <form action={signStep
        .bind(null, id, step)} className="mt-6 grid gap-3">
      <Field id="word" label={t("wordLabel")}>
        <Input name="word" required maxLength={80} autoComplete="off"
          data-testid="word" /></Field>
      <Button type="submit" size="lg" block data-testid="sign">
        {t(step === "brief" ? "signBrief" : "confirmPage")}</Button>
    </form>}
  </div></Shell>;
}
