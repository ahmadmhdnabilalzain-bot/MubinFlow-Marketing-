import { getTranslations } from "next-intl/server";
import { ShieldCheck } from "lucide-react";
import { Button, Card, CardHeader, EmptyState, Field, Input, Status }
  from "../../../../components/app";
import { Refusal } from "../../../../components/refusal";
import { confirmView } from "../../../../server/data/mine-order-confirm";
import { requireClientPerson } from "../../../../server/seat";
import { signStep } from "./actions";

/** What the owner confirms on this order: the brief, then the page
 * we read back, each with the typed confirming word (LEDGER 4te). */
export default async function OrderConfirm({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | undefined>> }) {
  const seat = await requireClientPerson();
  const { id } = await params;
  const q = await searchParams;
  const t = await getTranslations("orderConfirm");
  const r = await confirmView(seat, seat.client, id);
  if (!r.ok) return <Refusal code={r.code} message={r.message} />;
  const v = r.value;
  const owner = seat.signer.role === "client-owner";
  const step = v.next === "sign-brief" ? "brief" as const
    : v.next === "confirm-readback" ? "readback" as const : null;
  const page = v.readBack ? (v.readBack.lang === "ar" ? v.readBack.ar
    : v.readBack.en) : "";
  return <div data-testid="order-confirm" className={"app-scope rise mx-auto "
    + "max-w-3xl px-4 pb-24 pt-6 md:px-8"}>
    <h1 className="app-t-h1">{t("title")}</h1>
    <p className="app-t-lead mt-1">{t(`lead.${v.next}`)}</p>
    {q["e"] ? <p role="alert" className="app-t-small mt-3 text-app-bad">
      {t(q["e"] === "wrong-word" ? "errWord" : "errNotReady")}</p> : null}
    {q["r"] === "ok" ? <Status tone="ok">{t("done")}</Status> : null}
    {v.next === "sign-brief" && v.brief ? <Card className="mt-6">
      <CardHeader title={t("briefTitle", { version: v.brief.version })} />
      <p className="app-t-body">{t("briefBody")}</p></Card> : null}
    {v.next === "confirm-readback" ? <Card className="mt-6">
      <CardHeader title={t("pageTitle")} />
      <div dir="auto" className="app-t-body whitespace-pre-line"
        data-testid="readback-page">{page}</div></Card> : null}
    {step === null ? <EmptyState className="mt-6"
      icon={<ShieldCheck size={20} />} title={t(`empty.${v.next}.title`)}
      body={t(`empty.${v.next}.body`)} /> : owner
      ? <form action={signStep.bind(null, id, step)} className={"mt-6 "
        + "grid gap-3"}>
        <Field id="word" label={t("wordLabel")}>
          <Input name="word" required maxLength={80} autoComplete="off"
            data-testid="word" /></Field>
        <Button type="submit" size="lg" block data-testid="sign">
          {t(step === "brief" ? "signBrief" : "confirmPage")}</Button>
      </form> : <p className="app-t-small mt-6">{t("ownerOnly")}</p>}
  </div>;
}
