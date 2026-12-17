// The priced lines of a tier or an order: what each line is, how many
// a month, the price of each, its net; then the total. The agency
// charges no VAT, so no VAT line shows unless a VAT amount is set.
// Money is shown in the reader's form; a line's words are the
// agency's own (data), shown as written. Set as a receipt.
import { getLocale, getTranslations } from "next-intl/server";
import { aed } from "../../lib/format";
import { lineNamer } from "../../lib/line-text";
import { SeoGeoNote } from "./seo-geo-note";
import { isLocale } from "../../i18n/config";
import type { PricedLine } from "../../server/data/mine-money";

type Sums = { lines: PricedLine[]; netFils: number; vatFils: number;
  grossFils: number; creditFils?: number };

export async function PricedLines({ s }: { s: Sums }) {
  const t = await getTranslations("me.money");
  const name = await lineNamer();
  const raw = await getLocale();
  const locale = isLocale(raw) ? raw : "en";
  const m = (fils: number) => aed(locale, fils / 100);
  const credit = s.creditFils ?? 0;
  return <div data-testid="priced">
    <ul className="divide-y divide-dashed divide-line text-sm">
      {s.lines.map((l, i) => <li key={i} className="py-3"
        data-testid="priced-line">
        <div className="flex items-start justify-between gap-3">
          <span dir="auto" className="font-medium">
            {name(l.description)}</span>
          <span dir="ltr" className="figure shrink-0 font-semibold">
            {m(l.netFils)}</span>
        </div>
        {l.kind === "content" ? <p className="mt-0.5 text-xs text-ink-3">
          {t("each", { n: l.quantity, price: m(l.unitFils) })}</p> : null}
        <SeoGeoNote description={l.description} />
        {l.taxNote ? <p className="mt-0.5 text-xs text-ink-3"
          data-testid="tax-note">{t("boostNote")}</p> : null}
      </li>)}
    </ul>
    <dl className={"mt-1 grid grid-cols-[1fr_auto] gap-x-3 gap-y-1 "
      + "border-t-2 border-ink/80 pt-3 text-sm"}>
      {s.vatFils > 0 ? <>
        <dt className="text-ink-2">{t("net")}</dt>
        <dd dir="ltr">{m(s.netFils)}</dd>
        <dt className="text-ink-2">{t("vat")}</dt>
        <dd dir="ltr" data-testid="vat">{m(s.vatFils)}</dd></> : null}
      {credit > 0 ? <><dt className="text-ink-2">{t("credit")}</dt>
        <dd dir="ltr">−{m(credit)}</dd></> : null}
      <dt className="display text-lg">{t("total")}</dt>
      <dd dir="ltr" className="display figure text-lg" data-testid="total">
        {m(s.grossFils - credit)}</dd>
    </dl>
  </div>;
}
