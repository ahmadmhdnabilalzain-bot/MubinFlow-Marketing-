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
import { tiersShown } from "../../../lib/shown";
import { Proposal } from "../../../components/client/proposal";
import { Appendix } from "../../../components/client/appendix";
import { studyOf } from "../../../server/data/mine-study";
import { Refusal } from "../../../components/refusal";
import { Badge } from "../../../components/ui/badge";
import { Card } from "../../../components/ui/card";
import { priced } from "../../../server/data/mine-money";
import { asksOf } from "../../../server/data/mine-ask";
import type { Ask, ProposalView, Tier } from "../../../server/data/mine-types";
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
  const tt = await getTranslations("me.tier");
  const raw = await getLocale();
  const locale = isLocale(raw) ? raw : "en";
  const r = await asksOf(seat, seat.client);
  if (!r.ok) return <Refusal code={r.code} message={r.message} />;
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
    if (a.type === "other") return <Card key={a.action}>
      <Badge>{t("action")}</Badge>
      <p className="mt-2 font-medium">{t("otherTitle")}</p>
      <div className="mt-3"><ApprovePiece action={a.action} hash={a.hash}
        to="/client/waiting" /></div></Card>;
    const tiers = a.tier ? (a.body.tiers as Tier[] | undefined) : undefined;
    // a proposal with no total for an option is not shown (`LEDGER.md` 4bo)
    if (tiers && !tiersShown(tiers)) return <Card key={a.id}>
      <Badge tone="accent">{t("document")}</Badge>
      <h2 className="mt-2 text-lg font-semibold">{a.name}</h2>
      <p className="mt-2 text-sm text-ink-2" data-testid="withheld">
        {tt("withheld")}</p></Card>;
    const lines = tiers ? await priced(a.body.tiers) : [];
    const proposal = a.tier ? a.body.proposal as ProposalView | undefined
      : undefined;
    const study = proposal ? await studyOf(seat, seat.client) : null;
    const pitches = Object.fromEntries((proposal?.options ?? []).map(
      (o) => [o.tier, o.pitch]));
    return <Card key={a.id}>
      <Badge tone="accent">{t("document")}</Badge>
      <h2 className="mt-2 text-lg font-semibold">{a.name}</h2>
      <p className="text-xs text-ink-2">{t("version", { n: a.version,
        at: day(locale, a.date) })}</p>
      {proposal ? <div className="mt-4"><Proposal p={proposal} /></div>
        : null}
      <div className="mt-4">
        {tiers ? <Tiers tiers={tiers} priced={lines} d={a}
          pitches={pitches} />
          : <ApproveDoc d={a} />}
        <NoBox about={{ type: "document", artifact: a.artifact,
          version: a.version, period: a.period }} to="/client/waiting" />
      </div>
      {study && study.ok ? <Appendix a={study.value} /> : <details
        className="mt-4">
        <summary className="min-h-11 cursor-pointer py-2 text-sm font-medium">
          {t("read")}</summary>
        <div className="doc-body"><DocView body={a.body} /></div>
      </details>}
    </Card>;
  };
  return <div className="rise">
    <h1 className="text-2xl font-semibold tracking-tight">{t("title")}
    </h1>
    <p className="mt-1 text-ink-2">{t("lead")}</p>
    <div className="mt-4"><Notice q={q} /></div>
    {r.value.length === 0 ? <Card className={
      "flex items-center gap-3 text-ink-2"
    }><PartyPopper aria-hidden />{t("nothing")}</Card> : null}
    <div className="grid gap-4">{await Promise.all(r.value.map(card))}
    </div>
  </div>;
}
