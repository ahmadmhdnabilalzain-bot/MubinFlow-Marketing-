// Each post with its figures at each reading and its 72-hour
// judgement; a figure the platform did not give says so.
import { getLocale, getTranslations } from "next-intl/server";
import { leadMark, type PostCard } from "../../client/figures";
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
    const j = p.judgement;
    const last = leadMark(p.marks, j);
    const lead = j && SHOWN.includes(j.measure as never) ? j.measure
      : "reach";
    const others = SHOWN.filter((k) => k !== lead);
    const val = (k: string) => {
      const v = last?.figures[k];
      return v === null || v === undefined ? null : num(locale, v, 0);
    };
    return <li key={p.post}><Card className="p-5" data-testid="post">
      <p dir="auto" className="font-medium">
        {p.title || t(`kind.${p.kind}`)}</p>
      <p className="text-xs text-ink-2">{t(`platform.${p.platform}`)}
        {" · "}{dateTime(locale, p.postedAt)}</p>
      <p className="mt-4 flex items-baseline gap-2">
        <span className="display figure text-6xl" data-testid="post-lead">
          {val(lead) ?? <span className="text-base font-normal text-ink-2">
            {t("notGiven")}</span>}</span>
        <span className="text-sm text-ink-2">{t(`measure.${lead}`)}</span>
      </p>
      <dl className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
        {others.map((k) => <div key={k}>
          <dd className="figure inline font-semibold">
            {val(k) ?? <span className="font-normal text-ink-2">
              {t("notGiven")}</span>}</dd>{" "}
          <dt className="inline text-xs text-ink-2">
            {t(`measure.${k}`)}</dt></div>)}
      </dl>
      <p className="mt-3 text-xs text-ink-2">{last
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
