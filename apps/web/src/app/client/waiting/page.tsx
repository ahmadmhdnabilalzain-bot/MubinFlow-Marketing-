import { getLocale, getTranslations } from "next-intl/server";
import Link from "next/link";
import { ChevronRight, PartyPopper } from "lucide-react";
import { paymentsOn } from "../../../server/flags";
import { DocView } from "../../../components/doc-view";
import {
  ApproveDoc, ApprovePiece, DeclineSend, NoBox,
} from "../../../components/client/decide";
import { Notice } from "../../../components/client/notice";
import { Versions } from "../../../components/client/versions";
import { PieceFrame } from "../../../components/client/piece-frame";
import { Tiers } from "../../../components/client/tiers";
import { moreWaiting, OwedCards }
  from "../../../components/client/owed-cards";
import { Refusal } from "../../../components/refusal";
import { OrdersUnread } from
  "../../../components/client/orders-unread";
import { Badge } from "../../../components/ui/badge";
import { Empty } from "../../../components/states/empty";
import { Card } from "../../../components/ui/card";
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
  const more = await moreWaiting(seat);
  const clear = !more.unread && !more.docs
    && r.value.length + more.owed.length + more.steps.length === 0;
  const card = async (a: Ask) => {
    if (a.type === "piece") return <Card key={a.action}>
      <Badge tone="warn">{t("piece")}</Badge>
      <div className="mt-3"><Versions post={a.post} />
        <PieceFrame post={a.post}
        client={seat.client} /></div>
      <div className="mt-4 grid gap-1">
        <ApprovePiece action={a.action} hash={a.hash}
          to="/client/waiting" />
        <NoBox about={{ type: "piece", action: a.action }}
          to="/client/waiting" />
        <Link href={`/client/piece/${a.post.id}`} className={
          "flex min-h-11 items-center justify-center gap-1 text-sm "
          + "text-ink-2"
        }>{t("open")}<ChevronRight size={16} aria-hidden
          className="rtl:rotate-180" /></Link>
      </div></Card>;
    if (a.type === "send") return <Card key={a.action}>
      <Badge tone="warn">{a.channel === "email" ? t("sendEmail")
        : t("sendWhatsapp")}</Badge>
      <p className="mt-2 font-medium">{t("sendPeople", { n: a.people })}</p>
      {a.subject ? <p className="mt-2 text-sm font-medium" dir="auto">
        {a.subject}</p> : null}
      <p className="mt-2 whitespace-pre-wrap text-sm" dir="auto">
        {a.words}</p>
      {a.failed ? <p className="mt-3 text-sm font-medium" dir="auto">
        {t("sendFailed", { why: a.failed })}</p>
        : <div className="mt-3"><ApprovePiece action={a.action}
          hash={a.hash} to="/client/waiting" />
          <DeclineSend action={a.action} to="/client/waiting" /></div>}
    </Card>;
    if (a.type === "other") return <Card key={a.action}>
      <Badge>{t("action")}</Badge>
      <p className="mt-2 font-medium">{t("otherTitle")}</p>
      <div className="mt-3"><ApprovePiece action={a.action} hash={a.hash}
        to="/client/waiting" /></div></Card>;
    const tiers = a.tier ? (a.body.tiers as Tier[] | undefined) : undefined;
    const lines = tiers ? await priced(a.body.tiers) : [];
    return <Card key={a.id}>
      <Badge tone="accent">{t("document")}</Badge>
      <h2 className="mt-2 text-lg font-semibold">{a.name}</h2>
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
        <div className="doc-body"><DocView body={shownBody(a.body)} /></div>
      </details>
    </Card>;
  };
  return <div className="rise">
    <h1 className="text-3xl font-semibold tracking-tight">{t("title")}
    </h1>
    <p className="mt-1 text-ink-2">{t("lead")}</p>
    <div className="mt-4"><Notice q={q} /></div>
    {more.unread ? <OrdersUnread again="/client/waiting" /> : null}
    <OwedCards more={more} client={seat.client} />
    {clear ? <Empty Icon={PartyPopper} testId="nothing-waits"
      title={t("nothing")} lead={t("nothingLead")} /> : null}
    <div className="grid gap-4">{await Promise.all(r.value.map(card))}
    </div>
  </div>;
}

/** With payment off a recommendation shows no sums (LEDGER 4qq). */
function shownBody(body: Record<string, unknown>) {
  if (paymentsOn() || !Array.isArray(body.tiers)) return body;
  const tiers = (body.tiers as Record<string, unknown>[]).map((t) => {
    const { contentForPeriod: _c, boostingForPeriod: _b, ...rest } = t;
    return rest;
  });
  return { ...body, tiers };
}
