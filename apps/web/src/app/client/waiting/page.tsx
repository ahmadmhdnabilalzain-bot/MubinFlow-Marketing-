import { getLocale, getTranslations } from "next-intl/server";
import Link from "next/link";
import { ChevronRight, PartyPopper } from "lucide-react";
import { DocView } from "../../../components/doc-view";
import {
  ApproveDoc, ApprovePiece, NoBox,
} from "../../../components/client/decide";
import { Notice } from "../../../components/client/notice";
import { Versions } from "../../../components/client/versions";
import { PieceFrame } from "../../../components/client/piece-frame";
import { Tiers } from "../../../components/client/tiers";
import { Refusal } from "../../../components/refusal";
import { Badge } from "../../../components/ui/badge";
import { Empty } from "../../../components/states/empty";
import { Card } from "../../../components/ui/card";
import { ScreenHero } from "../../../components/ui/hero";
import { priced } from "../../../server/data/mine-money";
import { asksOf } from "../../../server/data/mine-ask";
import type { Ask, Tier } from "../../../server/data/mine-types";
import { requireClientPerson } from "../../../server/seat";
import { day } from "../../../lib/format";
import { isLocale } from "../../../i18n/config";
import { pageTitle } from "../../../lib/page-title";

export const generateMetadata = pageTitle("clientWaiting");

export default async function Waiting({ searchParams }: {
  searchParams: Promise<Record<string, string | undefined>> }) {
  const seat = await requireClientPerson();
  const q = await searchParams;
  const t = await getTranslations("me.waiting");
  const raw = await getLocale();
  const locale = isLocale(raw) ? raw : "en";
  const r = await asksOf(seat, seat.client);
  if (!r.ok) return <Refusal code={r.code} message={r.message} />;
  const card = async (a: Ask) => {
    if (a.type === "piece") return <Card key={a.action} className={
      "grid gap-6 md:grid-cols-[minmax(0,19rem)_1fr] md:items-start"}>
      <PieceFrame post={a.post} client={seat.client} />
      <div className="grid content-start gap-1">
        <Badge tone="warn" className="mb-3 w-fit">{t("piece")}</Badge>
        <Versions post={a.post} />
        <ApprovePiece action={a.action} hash={a.hash}
          to="/client/waiting" />
        <NoBox about={{ type: "piece", action: a.action }}
          to="/client/waiting" />
        <Link href={`/client/piece/${a.post.id}`} className={
          "flex min-h-11 items-center justify-center gap-1 text-sm "
          + "font-medium text-ink-2 hover:text-ink"
        }>{t("open")}<ChevronRight size={16} aria-hidden
          className="rtl:rotate-180" /></Link>
      </div></Card>;
    if (a.type === "other") return <Card key={a.action}>
      <Badge>{t("action")}</Badge>
      <p className="mt-2 font-medium">{t("otherTitle")}</p>
      <div className="mt-3"><ApprovePiece action={a.action} hash={a.hash}
        to="/client/waiting" /></div></Card>;
    const tiers = a.tier ? (a.body.tiers as Tier[] | undefined) : undefined;
    const lines = tiers ? await priced(a.body.tiers) : [];
    return <Card key={a.id}>
      <Badge tone="accent">{t("document")}</Badge>
      <h2 className="display mt-3 text-2xl">{a.name}</h2>
      <p className="text-xs text-ink-2">{t("version", { n: a.version,
        at: day(locale, a.date) })}</p>
      <div className="mt-4">
        {tiers ? <Tiers tiers={tiers} priced={lines} d={a} />
          : <ApproveDoc d={a} />}
        <NoBox about={{ type: "document", artifact: a.artifact,
          version: a.version, period: a.period }} to="/client/waiting" />
      </div>
      <details className="mt-4">
        <summary className="min-h-11 cursor-pointer py-2 text-sm font-medium">
          {t("read")}</summary>
        <div className="doc-body"><DocView body={a.body} /></div>
      </details>
    </Card>;
  };
  return <div className="stagger">
    <ScreenHero art="glass" title={t("title")} lead={t("lead")}>
      <p className="display figure text-6xl text-deep-glow">
        {r.value.length}</p></ScreenHero>
    <Notice q={q} />
    {r.value.length === 0 ? <Empty Icon={PartyPopper} testId="nothing-waits"
      title={t("nothing")} lead={t("nothingLead")} /> : null}
    <div className="grid gap-4">{await Promise.all(r.value.map(card))}
    </div>
  </div>;
}
