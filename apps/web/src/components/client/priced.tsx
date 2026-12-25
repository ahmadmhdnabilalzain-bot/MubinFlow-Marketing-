// The priced lines of a tier or an order: what each line is, how many
// a month, the price of each, its net; then the total. The agency
// charges no VAT, so no VAT line shows unless a VAT amount is set.
// Money is shown in the reader's form; a line's words are the
// agency's own (data), shown as written.
import { getLocale, getTranslations } from "next-intl/server";
import { aed } from "../../lib/format";
import { lineNamer } from "../../lib/line-text";
import { paymentsOn } from "../../server/flags";
import { SeoGeoNote } from "./seo-geo-note";
import { isLocale } from "../../i18n/config";
import type { PricedLine } from "../../server/data/mine-money";

type Sums = { lines: PricedLine[]; netFils: number;
  grossFils: number; creditFils?: number; unpriced?: boolean };

export async function PricedLines({ s }: { s: Sums }) {
  if (!paymentsOn()) return null;
  // no figure and no 0 while the price is not set (5ca)
  if (s.unpriced) {
    const held = await getTranslations("signup.checkoutHeld");
    return <p className="app-t-small" data-testid="price-later">
      {held("priceLater")}</p>;
  }
  const t = await getTranslations("me.money");
  const name = await lineNamer();
  const raw = await getLocale();
  const locale = isLocale(raw) ? raw : "en";
  const m = (fils: number) => aed(locale, fils / 100);
  const credit = s.creditFils ?? 0;
  return <div data-testid="priced">
    <ul className="m-0 list-none p-0 app-t-small">
      {s.lines.map((l, i) => <li key={i} className={"py-2.5 "
        + "shadow-[0_-1px_0_var(--app-line)]"}
        data-testid="priced-line">
        <div className="flex items-start justify-between gap-3">
          <span dir="auto" className="text-app-ink">
            {name(l.description)}</span>
          <span dir="ltr" className={"figure shrink-0 font-medium "
            + "text-app-ink"}>
            {m(l.netFils)}</span>
        </div>
        {l.kind === "content" ? <p className="app-t-caption">
          {t("each", { n: l.quantity, price: m(l.unitFils) })}</p> : null}
        <SeoGeoNote description={l.description} />
        {l.taxNote ? <p className="text-xs text-ink-3"
          data-testid="tax-note">{t("boostNote")}</p> : null}
      </li>)}
    </ul>
    <dl className="app-t-small mt-2 grid grid-cols-[1fr_auto] gap-x-3 gap-y-1">
      {credit > 0 ? <><dt>{t("credit")}</dt>
        <dd dir="ltr">−{m(credit)}</dd></> : null}
      <dt className="font-semibold text-app-ink">{t("total")}</dt>
      <dd dir="ltr" data-testid="total"
        className="figure font-semibold text-app-ink">
        {m(s.grossFils - credit)}</dd>
    </dl>
  </div>;
}
