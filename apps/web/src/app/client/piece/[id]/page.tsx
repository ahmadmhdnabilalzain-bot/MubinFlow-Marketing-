import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import {
  ApprovePiece, NoBox,
} from "../../../../components/client/decide";
import { Notice } from "../../../../components/client/notice";
import { Versions } from "../../../../components/client/versions";
import { PieceFrame } from "../../../../components/client/piece-frame";
import { Refusal } from "../../../../components/refusal";
import { Badge } from "../../../../components/ui/badge";
import { idParam } from "../../../../lib/params";
import { pieceShown } from "../../../../server/data/mine-ask";
import { Revise, Unpaid } from "../../../../components/client/revise";
import { requireClientPerson } from "../../../../server/seat";

export default async function Piece({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | undefined>> }) {
  const seat = await requireClientPerson();
  const { id } = await params;
  const q = await searchParams;
  const t = await getTranslations("me.piece");
  const r = await pieceShown(seat, seat.client, idParam(id));
  if (!r.ok) return <Refusal code={r.code} message={r.message} />;
  const { post, ask, view } = r.value;
  const here = `/client/piece/${post.id}`;
  return <div className="rise mx-auto max-w-md">
    <Link href="/client/waiting" className={
      "mb-4 inline-flex min-h-11 items-center gap-1 text-sm text-ink-2"
    }><ArrowLeft size={16} aria-hidden className="rtl:rotate-180" />
      {t("back")}</Link>
    <div className="mb-3 flex items-center gap-2">
      <h1 className="text-xl font-semibold tracking-tight">{t("title")}
      </h1>
      <Badge tone={ask ? "warn" : "neutral"}>
        {ask ? t("asked") : t(`stateLabel.${post.state
          === "changes-requested" && !post.withMaker ? "with-team"
          : post.state}` as never)}
      </Badge>
    </div>
    <Notice q={q} />
    <Versions post={post} />
    {view.paid
      ? <PieceFrame post={post} client={seat.client} />
      : <Unpaid period={view.period} />}
    {view.paid && ask && ask.type === "piece" ? <div className={
      "mt-5 grid gap-1"}>
      <ApprovePiece action={ask.action} hash={ask.hash} to={here} />
      <NoBox about={{ type: "piece", action: ask.action }} to={here} />
      <p className="mt-2 text-xs text-ink-2">{t("silence")}</p>
    </div> : view.paid ? <p className="mt-4 text-sm text-ink-2">
      {t("nothingAsked")}</p> : null}
    {view.paid && ask && ask.type === "piece" ? <Revise view={view}
      post={post.id} action={ask.action} to={here} /> : null}
  </div>;
}
