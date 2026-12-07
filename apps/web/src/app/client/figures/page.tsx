import { getLocale, getTranslations } from "next-intl/server";
import { FiguresChart } from "../../../components/client/chart";
import { Refusal } from "../../../components/refusal";
import { Badge } from "../../../components/ui/badge";
import { Card, SectionTitle } from "../../../components/ui/card";
import { FIGURE_KINDS, FIGURES_NEEDS } from "../../../client/figures";
import { figuresOf } from "../../../server/data/mine-figures";
import { requireClientPerson } from "../../../server/seat";
import { dateTime, num } from "../../../lib/format";
import { intlTag, isLocale } from "../../../i18n/config";

export const metadata = { title: "My figures" };
const TONE = { ahead: "accent", "on-course": "accent", behind: "warn",
  "too-early": "neutral" } as const;

export default async function Figures() {
  const seat = await requireClientPerson();
  const t = await getTranslations("me.figures");
  const raw = await getLocale();
  const locale = isLocale(raw) ? raw : "en";
  const r = await figuresOf(seat, seat.client);
  if (!r.ok) return <Refusal code={r.code} message={r.message} />;
  const v = r.value;
  return <div className="rise">
    <h1 className="text-2xl font-semibold tracking-tight">{t("title")}</h1>
    <p className="mt-2 rounded-2xl bg-warn-wash p-3 text-sm text-warn">
      {t("made")}</p>
    <div className="mt-5 grid gap-4">
      {FIGURE_KINDS.map((k) => {
        const m = v.verdict[k];
        return <Card key={k}>
          <div className="flex items-start justify-between gap-3">
            <h2 className="text-lg font-semibold">{t(`kind.${k}`)}</h2>
            <Badge tone={TONE[m.verdict]}>{t(`verdict.${m.verdict}`)}
            </Badge>
          </div>
          <p className="mt-1 text-sm text-ink-2">{m.verdict === "too-early"
            ? t("saysEarly") : t(m.verdict === "ahead" ? "saysAhead"
              : m.verdict === "behind" ? "saysBehind" : "saysOn", {
              actual: num(locale, m.actual, 0),
              target: num(locale, m.target, 0),
              gap: num(locale, Math.abs(m.gap) * 100, 0) })}</p>
          <div className="mt-3"><FiguresChart days={v.series[k]}
            locale={intlTag(locale)} target={t("target")}
            actual={t("actual")} /></div>
        </Card>;
      })}
    </div>
    <SectionTitle>{t("posts")}</SectionTitle>
    <ul className="grid gap-3">
      {v.posts.map((p) => <li key={p.id}>
        <Card className="p-4">
          <p className="font-medium">{p.title}</p>
          <p className="text-xs text-ink-2">
            {t(`platform.${p.platform}`)} · {dateTime(locale, p.postedAt)}
          </p>
          <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
            {(["reach", "engagement", "profileVisits"] as const).map((k) =>
              <div key={k} className="rounded-xl bg-wash p-2">
                <dd className="text-lg font-semibold">
                  {num(locale, p[k], 0)}</dd>
                <dt className="text-[11px] text-ink-2">{t(`kind.${k}`)}
                </dt></div>)}
          </dl>
        </Card></li>)}
    </ul>
    <details className="mt-6 text-xs text-ink-2">
      <summary className="min-h-11 cursor-pointer py-3">{t("needs")}
      </summary>
      <ul className="list-disc ps-5">{FIGURES_NEEDS.map((n) =>
        <li key={n}>{n}</li>)}</ul>
    </details>
  </div>;
}
