import { AppHome, ServiceNames }
  from "../../../components/client/app-home-line";
import { getLocale, getTranslations } from "next-intl/server";
import Link from "next/link";
import { Refusal } from "../../../components/refusal";
import { PricedLines } from "../../../components/client/priced";
import { Badge } from "../../../components/ui/badge";
import { Card } from "../../../components/ui/card";
import { offeredTiers, moneyOf } from "../../../server/data/mine-money";
import { requireClientPerson } from "../../../server/seat";
import { isLocale } from "../../../i18n/config";
import { aedFils, day, range } from "../../../lib/format";
import { uaeDayAt } from "../../../lib/uae-day";
import { answersDue, heldHref, heldWhy, orderServices, payableNow }
  from "../../../server/data/order-truth";
import { Received } from "../../../components/signup/received";
import { paymentsOn } from "../../../server/flags";
import { pageTitle } from "../../../lib/page-title";

export const generateMetadata = pageTitle("clientPlan");

export default async function Plan() {
  const seat = await requireClientPerson();
  const t = await getTranslations("me.plan");
  const n = await getTranslations("me.tier.name");
  const raw = await getLocale();
  const locale = isLocale(raw) ? raw : "en";
  const [tiers, money] = await Promise.all([
    offeredTiers(seat, seat.client), moneyOf(seat, seat.client)]);
  if (!tiers.ok) return <Refusal code={tiers.code} message={tiers.message} />;
  if (!money.ok) return <Refusal code={money.code} message={money.message} />;
  const today = uaeDayAt();
  const mine = money.value.orders.filter((o) => o.tier !== "study");
  const order = mine.find((o) => today >= o.period.start
    && today <= o.period.end) ?? mine[0];
  const o = await getTranslations("me.orders");
  const named = order
    ? await orderServices(seat.client, order.id) : [];
  const owed = order !== undefined
    && await payableNow(seat.client, order.id, order.state);
  const answers = order && !owed
    ? await answersDue(seat, seat.client, order.id, order.state)
    : undefined;
  const held = order && await heldWhy(seat.client, order.id);
  const mend = held ? await heldHref(seat.client, order.id) : null;
  const lang = locale === "ar" ? "ar" : "en";
  const name = (x: string) => n.has(x as never) ? n(x as never) : x;
  return <div className="rise">
    <h1 className="text-3xl font-semibold tracking-tight">{t("title")}</h1>
    <p className="mt-1 text-ink-2">{t("lead")}</p>
    <Card className="mt-5" data-testid="chosen">
      {order ? <>
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-lg font-semibold">{named.length
            ? <ServiceNames of={named} lang={lang} />
            : name(order.tier)}</h2>
          {paymentsOn() && (order.state === "paid" || owed)
            ? <Badge tone={order.state === "paid" ? "accent"
            : "warn"}>{t(`orderState.${order.state}` as never)}</Badge>
            : null}
        </div>
        {held ? <Received why={held} href={mend} /> : null}
        {answers ? <div data-testid="answers-due">
          <Badge tone="warn">
            <AppHome id="answers-title" lang={lang} /></Badge>
          <p className="text-sm"><AppHome id="answers-lead" lang={lang}
            vars={{ n: answers.count }} />{" "}
            <Link href={answers.href} className={"inline-flex min-h-11 "
              + "items-center font-medium text-accent"}>
              <AppHome id="answers-go" lang={lang} /></Link></p>
        </div> : null}
        {order.state === "paid" ? <p className="mb-3 text-sm text-ink-2">
          {t("chosen", { period: range(locale, order.period.start,
            order.period.end) })}</p> : null}
        <PricedLines s={order} />
        {owed ? <Link data-testid="plan-pay" className={"mt-3 inline-flex "
          + "min-h-11 items-center font-medium text-accent"}
          href={`/checkout/${seat.client}?order=${order.id}`}>
          {o("pay")}</Link> : null}</>
        : <p className="text-ink-2">{t("notChosen")}{" "}
          {tiers.value?.tiers.length
            ? <Link href="/client/waiting"
              className="font-medium text-accent">{t("choose")}</Link>
            : null}</p>}
    </Card>
    <h2 className="mb-2 mt-6 text-lg font-semibold">{t("offered")}</h2>
    {!tiers.value || tiers.value.tiers.length === 0
      ? <Card className="text-ink-2">{t("none")}</Card>
      : <div className="grid gap-3">
        <p className="text-xs text-ink-3">
          {t("version", { n: tiers.value.version })}</p>
        <div className="grid items-start gap-3 lg:grid-cols-3">
          {tiers.value.tiers.map((x) => {
            const mine = order?.tier === x.tier;
            return <Card key={x.tier} data-testid={`tier-${x.tier}`}
              className={mine ? "border-accent ring-2 ring-accent/20"
                : ""}>
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <h3 className="text-base font-semibold">{name(x.tier)}
                </h3>
                {mine ? <Badge tone="accent">{t("yours")}</Badge> : null}
              </div>
              {paymentsOn() && !x.unpriced ? <p className="mb-3 flex
                flex-wrap items-baseline
                gap-x-1.5 border-b border-line pb-3">
                <span dir="ltr" className="whitespace-nowrap text-xl
                  font-semibold tracking-tight">
                  {aedFils(locale, x.grossFils)}</span>
                <span className="whitespace-nowrap text-sm text-ink-2">
                  {t("perPackage")}</span></p> : null}
              <PricedLines s={x} /></Card>;
          })}
        </div></div>}
  </div>;
}
