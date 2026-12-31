// The priced lines of a tier or an order: what each line is, how many
// a month, the price of each, its net; then the total. The agency
// charges no VAT, so no VAT line shows unless a VAT amount is set.
// Money is shown in the reader's form; a line reads as its service's
// name to an Arabic reader.
import { getLocale, getTranslations } from "next-intl/server";
import { aed } from "../../lib/format";
import { paymentsOn } from "../../server/flags";
import { SeoGeoNote } from "./seo-geo-note";
import { lineWords } from "../../lib/service-chats";
import { isLocale } from "../../i18n/config";
import type { PricedLine } from "../../server/data/mine-money";

type Sums = { service?: string; lines: PricedLine[]; netFils: number;
  grossFils: number; unpriced?: boolean };

export async function PricedLines({ s }: { s: Sums }) {
  if (!paymentsOn()) return null;
  // no figure and no 0 while the price is not set (5ca)
  if (s.unpriced) {
    const held = await getTranslations("signup.checkoutHeld");
    return <p className="app-t-small" data-testid="price-later">
      {held("priceLater")}</p>;
  }
  const t = await getTranslations("me.money");
  const raw = await getLocale();
  const locale = isLocale(raw) ? raw : "en";
  const m = (fils: number) => aed(locale, fils / 100);
  return <div data-testid="priced">
    <ul className="m-0 list-none p-0 app-t-small">
      {s.lines.map((l, i) => <li key={i} className={"py-2.5 "
        + "shadow-[0_-1px_0_var(--app-line)]"}
        data-testid="priced-line">
        <div className="flex items-start justify-between gap-3">
          <span dir="auto" className="text-app-ink">
            {lineWords(s.service, l.description, locale)}</span>
          <span dir="ltr" className={"figure shrink-0 font-medium "
            + "text-app-ink"}>
            {m(l.netFils)}</span>
        </div>
        <SeoGeoNote {...(s.service ? { service: s.service } : {})} />
      </li>)}
    </ul>
    <dl className="app-t-small mt-2 grid grid-cols-[1fr_auto] gap-x-3 gap-y-1">
      <dt className="font-semibold text-app-ink">{t("total")}</dt>
      <dd dir="ltr" data-testid="total"
        className="figure font-semibold text-app-ink">
        {m(s.grossFils)}</dd>
    </dl>
  </div>;
}
