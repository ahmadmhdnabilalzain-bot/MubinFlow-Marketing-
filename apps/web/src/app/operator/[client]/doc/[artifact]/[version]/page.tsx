import { getLocale, getTranslations } from "next-intl/server";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { DocView } from "../../../../../../components/doc-view";
import { Refusal } from "../../../../../../components/refusal";
import { Badge } from "../../../../../../components/ui/badge";
import { Card } from "../../../../../../components/ui/card";
import { documentPage } from "../../../../../../server/data/client";
import {
  artifactParam, clientParam, versionParam,
} from "../../../../../../lib/params";
import { requireOperator } from "../../../../../../server/seat";
import { day } from "../../../../../../lib/format";
import { isLocale } from "../../../../../../i18n/config";

export default async function Doc({ params }: { params: Promise<
  { client: string; artifact: string; version: string }> }) {
  const seat = await requireOperator();
  const p = await params;
  const t = await getTranslations("operator");
  const raw = await getLocale();
  const locale = isLocale(raw) ? raw : "en";
  const client = clientParam(p.client);
  const r = await documentPage(seat, client, artifactParam(p.artifact),
    versionParam(p.version));
  if (!r.ok) return <Refusal code={r.code} message={r.message} internal />;
  const d = r.value;
  const base = `/operator/${encodeURIComponent(client)}/doc/`
    + `${d.artifact}/`;
  const pill = (on: boolean) => "rounded-full border px-3 py-1 text-sm "
    + (on ? "border-accent bg-accent-wash text-accent"
      : "border-line text-ink-2");
  return <div className="rise mx-auto max-w-3xl">
    <Link href={`/operator/${encodeURIComponent(client)}`}
      className={
        "mb-4 inline-flex items-center gap-1 text-sm "
        + "text-ink-2 hover:text-ink"
      }>
      <ArrowLeft size={16} aria-hidden className={
        "rtl:rotate-180"
      } />{client}</Link>
    <h1 className="text-2xl font-semibold tracking-tight">{d.name}</h1>
    <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-ink-2">
      <Badge tone="accent">{d.status}</Badge>
      <span>{t("madeBy", { who: d.author, at: day(locale, d.date) })}</span>
    </div>
    <nav aria-label={t("versions")} className="mt-3 flex flex-wrap gap-2">
      {d.versions.map((n) => <Link key={n} href={base + n}
        aria-current={n === d.version ? "page" : undefined}
        className={pill(n === d.version)}>v{n}</Link>)}
    </nav>
    <Card className="mt-6"><DocView body={d.body} /></Card>
  </div>;
}
