import { getTranslations } from "next-intl/server";
import { Button } from "../../../../../components/ui/button";
import { Card } from "../../../../../components/ui/card";
import { Field, Input } from "../../../../../components/client/form";
import { pageTitle } from "../../../../../lib/page-title";
import { liveCheck } from "./actions";

export const generateMetadata = pageTitle("operatorJob");

/** The live check of a deployed site, run by the agency. */
export default async function OperatorJob({ params, searchParams }: {
  params: Promise<{ client: string; job: string }>;
  searchParams: Promise<Record<string, string | undefined>> }) {
  const { client, job } = await params;
  const q = await searchParams;
  const t = await getTranslations("operator.job");
  return <div className="rise grid gap-4">
    <h1 className="text-2xl font-semibold tracking-tight">{t("title")}</h1>
    <p dir="ltr" className="text-sm text-ink-2">{client} · {job}</p>
    {q.r ? <p role="status" data-testid="live-result">
      {t(`result.${q.r}` as never)}</p> : null}
    {q.e ? <p role="alert">{q.e}: {q.m}</p> : null}
    <Card><form action={liveCheck} className="grid gap-3">
      <input type="hidden" name="client" value={client} />
      <input type="hidden" name="job" value={job} />
      <Field label={t("domain")}><Input name="domain" dir="ltr" /></Field>
      <Field label={t("pointsAt")}><Input name="points-at" dir="ltr" /></Field>
      <Field label={t("build")}><Input name="build" dir="ltr"
        defaultValue={job.toLowerCase()} /></Field>
      <Field label={t("version")}><Input name="version" dir="ltr" /></Field>
      <Button>{t("run")}</Button></form></Card>
  </div>;
}
