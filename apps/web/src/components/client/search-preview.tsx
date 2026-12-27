// The change set the client reads, with its two buttons (LEDGER 4ry,
// 4sy): approve it, or send comments for a revision round. The
// items come in the client's language; nothing here is about us.
import { getTranslations } from "next-intl/server";
import { Check, Download } from "lucide-react";
import { approveSearch, commentSearch } from
  "../../app/client/search-actions";
import type { SearchView } from "../../server/search-doors-node";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Card } from "../ui/card";
import { Area } from "./form";
import { SearchFix } from "./search-fix";
import { WordGuard }
  from "./word-guard";
import { withBase } from "../../lib/base-path";
import { DOT } from "../../lib/format";

type Found = Extract<SearchView, { found: true }>;
// Arabic needs a roomier line and 14 px at least (the app's standard)
const SM = "text-sm leading-relaxed";
const MUTED = `${SM} text-ink-2`;

export async function SearchPreview({ v }: { v: Found }) {
  const t = await getTranslations("me.messages");
  const tone = v.state === "waiting" ? "warn" : "neutral";
  return <div className="grid gap-4">
    <div className="flex items-center gap-2">
      <h1 className={"text-xl font-semibold leading-relaxed "
        + "tracking-tight"}>{t("previewTitle")}</h1>
      <Badge tone={tone} className={SM}>{t(`state.${v.state}` as never)}
      </Badge>
    </div>
    <p className={MUTED} dir="auto">{t("intro", { site: v.site })}</p>
    {v.report ? <Card><div data-testid="search-report">
      {v.report.split("\n\n").map((part, i) => <p key={i} dir="auto"
        className={`mt-2 whitespace-pre-line first:mt-0 ${SM}`}>{part}</p>)}
    </div></Card> : null}
    {v.state === "preparing" ? <p role="status" className={SM}>
      {t("preparing")}</p> : <ol className="grid gap-3">
      {v.items.map((i) => <li key={i.id}><Card>
        <p className={MUTED}>{t(`section.${i.section}` as never)}
          {DOT}{t(`level.${i.level}` as never)}</p>
        <p className="mt-1 font-medium leading-relaxed" dir="auto">
          {i.title}</p>
        <p className={`mt-1 ${SM}`} dir="auto">{i.fix}</p>
        {i.where.length > 0 ? <p className={`mt-2 ${MUTED}`}>
          {t("where")}: <span dir="ltr" className="break-all">
            {i.where.join(", ")}</span></p> : null}
      </Card></li>)}
    </ol>}
    {v.state === "approved" ? <p role="status" className={
      `rounded-2xl bg-accent-wash p-3 text-accent ${SM}`}>
      {v.approvedBy === "silence"
        ? t("approvedBySilence", { hours: v.hours })
        : t("approvedByClient")}</p> : null}
    {v.pack ? <Button asChild className="w-full leading-relaxed">
      <a data-testid="search-pack" href={withBase(
        `/client/messages/pack/${encodeURIComponent(v.id)}`)}>
        <Download size={18} aria-hidden />{t("downloadPack")}</a>
    </Button> : null}
    {v.state === "waiting" ? <div className="grid gap-3">
      <form action={approveSearch}>
        <input type="hidden" name="order" value={v.id} />
        <Button type="submit" className="w-full leading-relaxed">
          <Check size={18} aria-hidden />{t("approve")}</Button>
      </form>
      {v.canComment ? <details className="group">
        <summary className={"flex min-h-11 cursor-pointer items-center "
          + `rounded-xl px-3 font-medium text-ink-2 hover:bg-wash ${SM}`}>
          {t("commentsOpen")}</summary>
        <form action={commentSearch} className="mt-2 grid gap-2">
          <input type="hidden" name="order" value={v.id} />
          <WordGuard kind="other">
            <Area name="comment" required
              aria-label={t("comment")} placeholder={t("commentHint")} />
          </WordGuard>
          <Button type="submit" variant="outline" className="leading-relaxed">
            {t("send")}</Button>
        </form>
      </details> : <p className={MUTED}>{t("revisionUsed")}</p>}
      <p className={MUTED}>{t("silence", { hours: v.hours })}</p>
    </div> : null}
    {v.fix ? <SearchFix id={v.id} fix={v.fix} /> : null}
  </div>;
}
