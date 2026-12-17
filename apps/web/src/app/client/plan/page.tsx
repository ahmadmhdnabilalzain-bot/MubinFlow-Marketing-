import { getLocale, getTranslations } from "next-intl/server";
import Link from "next/link";
import { Check } from "lucide-react";
import { Refusal } from "../../../components/refusal";
import { PricedLines } from "../../../components/client/priced";
import { Backdrop } from "../../../components/ui/art";
import { Badge } from "../../../components/ui/badge";
import { Card } from "../../../components/ui/card";
import { ScreenHero } from "../../../components/ui/hero";
import { OrderViz } from "../../../components/client/order-viz";
import { Money } from "../../../components/ui/money";
import { offeredTiers, moneyOf } from "../../../server/data/mine-money";
import { requireClientPerson } from "../../../server/seat";
import { isLocale } from "../../../i18n/config";
import { day } from "../../../lib/format";
import { pageTitle } from "../../../lib/page-title";

const MINE = "edge-mark shadow-[0_0_0_2px_var(--color-accent),"
  + "var(--shadow-lift)]";
export const generateMetadata = pageTitle("clientPlan");

export default async function Plan() {
  const seat = await requireClientPerson();
  const t = await getTranslations("me.plan");
  const n = await getTranslations("me.tier.name");
  const o = await getTranslations("me.orders");
  const raw = await getLocale();
  const locale = isLocale(raw) ? raw : "en";
  const [tiers, money] = await Promise.all([
    offeredTiers(seat, seat.client), moneyOf(seat, seat.client)]);
  if (!tiers.ok) return <Refusal code={tiers.code} message={tiers.message} />;
  if (!money.ok) return <Refusal code={money.code} message={money.message} />;
  const month = new Date().toISOString().slice(0, 7);
  const order = money.value.orders.find((o) => o.month === month
    && o.tier !== "study");
  const name = (x: string) => n.has(x as never) ? n(x as never) : x;
  return <div className="stagger">
    <ScreenHero art="ledger" title={t("title")} lead={t("lead")}>
      {order ? <div className="flex flex-wrap items-center gap-3">
        <Badge tone={order.state === "paid" ? "accent" : "warn"}>
          {t(`orderState.${order.state}` as never)}</Badge>
        <span className="display text-2xl">{name(order.tier)}</span>
      </div> : null}
    </ScreenHero>
    <Card deep data-testid="chosen"><Backdrop pane />
      {order ? <div className="grid grid-cols-1 gap-8 md:grid-cols-[1fr_1.2fr]
        md:items-start">
        <div className="min-w-0">
          <p className="text-deep-mute">
            {t("chosen", { month: day(locale, `${order.month}-01`) })}</p>
          <div className="mt-2 text-deep-ink">
            <Money l={locale} amount={(order.grossFils
              - (order.creditFils ?? 0)) / 100} size="xl" />
          </div>
          {order.state !== "paid" ? <Link href={`/checkout/${seat.client}`}
            className={"press mt-6 flex min-h-14 items-center "
              + "justify-center rounded-2xl bg-deep-glow px-6 text-base "
              + "font-semibold text-deep sm:inline-flex"}
            data-testid="plan-pay">{o("pay")}</Link> : null}
          <div className="mt-8"><OrderViz lines={order.lines}
            state={order.state} month={order.month} /></div>
        </div>
        <div className="min-w-0 rounded-2xl bg-card p-5 text-ink shadow-xl
          shadow-deep/40"><PricedLines s={order} /></div>
      </div> : <p className="text-deep-mute">{t("notChosen")}{" "}
        <Link href="/client/waiting" className="font-semibold
          text-deep-glow underline underline-offset-4">
          {t("choose")}</Link></p>}
    </Card>
    <h2 className="display mb-1 mt-12 text-2xl">{t("offered")}</h2>
    {!tiers.value || tiers.value.tiers.length === 0
      ? <Card className="mt-3 text-ink-2">{t("none")}</Card>
      : <div className="mt-3 grid gap-4">
        <p className="text-xs text-ink-3">
          {t("version", { n: tiers.value.version })}</p>
        <div className="grid items-start gap-4 lg:grid-cols-3">
          {tiers.value.tiers.map((x) => {
            const mine = order?.tier === x.tier;
            return <Card key={x.tier} data-testid={`tier-${x.tier}`}
              className={mine ? MINE : ""}>
              <div className="flex items-center justify-between gap-2">
                <h3 className="display text-xl">{name(x.tier)}</h3>
                {mine ? <Badge tone="accent"><Check size={12}
                  aria-hidden />{t("yours")}</Badge> : null}
              </div>
              <p className="mb-4 mt-4 flex flex-wrap items-baseline
                gap-x-2 border-b border-line pb-4">
                <Money l={locale} amount={x.grossFils / 100} size="xl" />
                <span className="whitespace-nowrap text-sm text-ink-2">
                  {t("perPackage")}</span></p>
              <PricedLines s={x} /></Card>;
          })}
        </div></div>}
  </div>;
}
