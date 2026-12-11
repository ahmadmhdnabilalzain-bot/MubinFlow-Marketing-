import { getTranslations } from "next-intl/server";
import { Badge } from "../../ui/badge";
import { Card } from "../../ui/card";
import { num, usd } from "../../../lib/format";
import type { Locale } from "../../../i18n/config";

type Rate = { assets: number; firstShot: number; share: number;
  wasteMicros: number; status: string };
const TONE = { "meets-aim": "accent", "below-aim": "warn",
  alarm: "bad", "too-few": "neutral" } as const;

/** One status badge: the word, never the colour alone. */
export async function Status({ status }: { status: string }) {
  const t = await getTranslations("firstShot");
  return <Badge tone={TONE[status as keyof typeof TONE] ?? "neutral"}>
    {t(`status.${status}`)}</Badge>;
}

/** The rate and waste of each name (agent or service). */
export async function ByName({ rows, locale, id }: {
  rows: Record<string, Rate>; locale: Locale; id: string }) {
  const t = await getTranslations("firstShot");
  const names = Object.keys(rows).sort();
  if (names.length === 0) {
    return <Card className="text-ink-2">{t("none")}</Card>;
  }
  return <Card className="p-0" data-testid={id}><table
    className="w-full text-sm"><thead><tr className="text-ink-3">
      <th className="text-start font-normal p-3">{t("name")}</th>
      <th className="text-end font-normal">{t("assets")}</th>
      <th className="text-end font-normal">{t("rate")}</th>
      <th className="text-end font-normal">{t("waste")}</th>
      <th className="text-start font-normal ps-3">{t("state")}</th>
    </tr></thead><tbody>{names.map((n) => {
      const r = rows[n]!;
      return <tr key={n} data-name={n} className="border-t border-line">
        <td className="p-3" dir="ltr">{n}</td>
        <td className="text-end">{num(locale, r.assets)}</td>
        <td className="text-end">{r.assets === 0 ? "-"
          : `${num(locale, r.share * 100, 0)}%`}</td>
        <td className="text-end" dir="ltr">{usd(locale, r.wasteMicros)}</td>
        <td className="ps-3"><Status status={r.status} /></td>
      </tr>;
    })}</tbody></table></Card>;
}

/** The waste by cause. */
export async function ByCause({ rows, locale }: {
  rows: Record<string, { count: number; micros: number }>;
  locale: Locale }) {
  const t = await getTranslations("firstShot");
  const names = Object.keys(rows).sort();
  if (names.length === 0) {
    return <Card className="text-ink-2">{t("noWaste")}</Card>;
  }
  return <Card className="p-0" data-testid="by-cause"><ul>{names.map(
    (n) => <li key={n} data-cause={n} className={"flex flex-wrap "
      + "items-center justify-between gap-2 border-b border-line p-3 "
      + "last:border-0"}>
      <span dir="ltr">{n}</span>
      <span>{t("times", { n: rows[n]!.count })}</span>
      <span dir="ltr">{usd(locale, rows[n]!.micros)}</span></li>)}
  </ul></Card>;
}
