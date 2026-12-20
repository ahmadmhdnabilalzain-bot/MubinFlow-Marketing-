import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { FiguresBody } from "../../../../components/client/figures-body";
import { Refusal } from "../../../../components/refusal";
import { spanOf } from "../../../../client/figures";
import { figuresFor } from "../../../../server/data/mine-figures";
import { requireOperator } from "../../../../server/seat";
import { pageTitle } from "../../../../lib/page-title";

export const generateMetadata = pageTitle("operatorStandingClient");

export default async function ClientStanding({ params, searchParams }: {
  params: Promise<{ client: string }>;
  searchParams: Promise<{ span?: string }> }) {
  const seat = await requireOperator();
  const t = await getTranslations("standing");
  const client = decodeURIComponent((await params).client);
  const span = spanOf((await searchParams).span);
  const r = await figuresFor(seat, client, "operator", span);
  return <div className="rise">
    <Link href="/operator/standing" className={
      "inline-flex min-h-11 items-center text-sm text-accent"}>
      {t("back")}</Link>
    <h1 className="text-2xl font-semibold tracking-tight">
      {t("clientTitle", { client })}</h1>
    {r.ok ? <FiguresBody v={r.value} operator
      base={`/operator/standing/${encodeURIComponent(client)}`} />
      : <Refusal code={r.code} message={r.message} internal />}
  </div>;
}
