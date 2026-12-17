// Each post with its figures at each reading and its 72-hour
// judgement; a figure the platform did not give says so.
import { getLocale, getTranslations } from "next-intl/server";
import type { PostCard } from "../../client/figures";
import { isLocale } from "../../i18n/config";
import { dateTime, num } from "../../lib/format";
import { Badge } from "../ui/badge";
import { Inbox } from "lucide-react";
import { Empty } from "../states/empty";
import { Card } from "../ui/card";

const TONE = { ahead: "accent", "as-expected": "neutral", behind: "warn",
  "too-few-to-judge": "neutral" } as const;
const SHOWN = ["reach", "views", "interactions", "linkTaps"] as const;

export async function PostsView({ posts }: { posts: PostCard[] }) {
  const t = await getTranslations("me.figures");
  const raw = await getLocale();
  const locale = isLocale(raw) ? raw : "en";
  if (posts.length === 0) {
    return <Empty compact Icon={Inbox} title={t("posts.none")} />;
  }
  const card = (p: PostCard) => {
      const last = p.marks.filter((m) => m.state === "read").at(-1);
      const j = p.judgement;
      return <li key={p.post}><Card className="p-4" data-testid="post">
        <p dir="auto" className="font-medium">
          {p.title || t(`kind.${p.kind}`)}</p>
        <p className="text-xs text-ink-2">{t(`platform.${p.platform}`)}
          {" · "}{dateTime(locale, p.postedAt)}</p>
        <dl className="mt-3 grid grid-cols-2 gap-2 text-center">
          {SHOWN.map((k) => {
            const v = last?.figures[k];
            return <div key={k} className="rounded-2xl bg-sunk p-2.5">
              <dd className="display figure text-xl">
                {v === null || v === undefined ? <span
                  className="text-sm font-normal text-ink-2">
                  {t("notGiven")}</span> : num(locale, v, 0)}</dd>
              <dt className="text-[11px] text-ink-2">
                {t(`measure.${k}`)}</dt></div>;
          })}
        </dl>
        <p className="mt-2 text-xs text-ink-2">{last
          ? t("readAt", { mark: t(`mark.${last.mark}`) })
          : t("notReadYet")}</p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          {j ? <Badge tone={TONE[j.verdict]}>
            {t(`judged.${j.verdict}`)}</Badge>
            : <Badge>{t("judged.waiting")}</Badge>}
          {j && j.actual !== null && j.median !== null
            ? <span className="text-xs text-ink-2">{t("judgedFigures", {
              actual: num(locale, j.actual, 0),
              median: num(locale, j.median, 0),
              measure: t(`measure.${j.measure}`) })}</span> : null}
        </div>
      </Card></li>;
  };
  const first = posts.slice(0, 4);
  const rest = posts.slice(4);
  return <>
    <ul className="grid gap-3 md:grid-cols-2">{first.map(card)}</ul>
    {rest.length > 0 ? <details className="mt-4">
      <summary className={"press inline-flex min-h-11 cursor-pointer "
        + "items-center rounded-2xl px-5 text-sm font-semibold surface"}>
        {t("morePosts", { n: rest.length })}</summary>
      <ul className="mt-3 grid gap-3 md:grid-cols-2">{rest.map(card)}</ul>
    </details> : null}
  </>;
}
