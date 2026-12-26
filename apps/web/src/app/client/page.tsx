import { getLocale, getTranslations } from "next-intl/server";
import { BarChart3, Bell, CircleHelp, ListChecks, Receipt, Tags }
  from "lucide-react";
import { Refusal } from "../../components/refusal";
import { Badge, Status, type Tone } from "../../components/app";
import { Tile } from "../../components/client/tile";
import { marketingFigureOfMeasure } from "@payroll/engine/marketing";
import { home as homeOf, orderNow, type Home }
  from "@payroll/marketing-client-api";
import { FigureLine, figureRow } from
  "../../components/client/figure-line";
import { isPayStep } from "../../lib/step-action";
import { Received } from "../../components/signup/received";
import { StepWords } from "../../components/client/step-words";
import { moreWaiting } from "../../components/client/owed-cards";
import { OrdersUnread } from "../../components/client/orders-unread";
import { oneThing } from "../../components/client/one-thing";
import { HomeHero } from "../../components/client/home-hero";
import { HomeStatus } from "../../components/client/home-status";
import { OrderTimeline } from "../../components/client/order-timeline";
import { timelineOfClient } from "../../server/data/mine-timeline";
import { range } from "../../lib/format";
import { answerable } from "../../server/answerable";
import { AppHome, ServiceNames }
  from "../../components/client/app-home-line";
import { orderServices } from "../../server/data/order-truth";
import { readApi } from "../../server/api-call";
import { requireClientPerson } from "../../server/seat";
import { paymentsOn } from "../../server/flags";
import { count } from "../../lib/format";
import { isLocale } from "../../i18n/config";
import { adsShownFor } from "../../server/ads-figures";
import { docLine } from "../../components/client/doc-words";

const TONE: Record<string, Tone> = { ahead: "ok", "on-the-path": "ok",
  behind: "warn", "not-read": "neutral" };

export default async function ClientHome() {
  const seat = await requireClientPerson();
  const t = await getTranslations("me.home");
  const a = await getTranslations("app.home");
  const tOrders = await getTranslations("me.orders");
  const pay = paymentsOn();
  const f = await getTranslations("me.figures");
  const raw = await getLocale();
  const locale = isLocale(raw) ? raw : "en";
  const r = await readApi<Home>(homeOf, seat);
  if (!r.ok) return <Refusal code={r.code} message={r.message} />;
  const { waiting, targets } = r.value;
  const open = r.value.openQuestions > 0
    ? await answerable(seat, r.value.openQuestions) : 0;
  const done = r.value.setup.done;
  const n = (x: number) => count(locale, x);
  const first = r.value.firstName;
  const lang = locale === "ar" ? "ar" : "en";
  const more = await moreWaiting(seat);
  const docs = more.docs
    ? { title: docLine("banner", lang).text,
      action: docLine("banner-action", lang).text } : null;
  const adsShown = await adsShownFor(seat, seat.client);
  const timeline = await timelineOfClient(seat, seat.client);
  // the API lists the newest order first
  const { rows, truth, owed, steps, unread, answers } = more;
  const latest = rows[0];
  const payable = (id: string) => truth.get(id)?.payable ?? false;
  const mine = latest ? truth.get(latest.id) : undefined;
  // a step with no page yet is only named, for the newest order
  const named = mine?.step && !mine.step.href
    && !isPayStep(mine.step.id) ? mine.step : null;
  const at = steps[0] ?? named;
  const step = at ? { href: at.href, title: <StepWords id={at.id}
    line={at.line} lang={lang} /> } : null;
  const shut = !!latest && (mine?.ended ?? latest.stage) === "closed";
  const waitingUs = !!latest && latest.state !== "paid" && !mine?.ended
    && !payable(latest.id) && !mine?.answers;
  const onTiles = waiting + owed.length + answers.length + steps.length
    + (docs ? 1 : 0);
  const one = onTiles === 1 && waiting === 1 ? await oneThing(seat) : null;
  const ps = await getTranslations("me.plan.orderState");
  const now = latest ? orderNow({ payment: latest.state, job: latest.job,
    kinds: [latest.stage], paymentsOn: pay,
    payable: payable(latest.id),
    answersDue: !!mine?.answers }) : null;
  const ao = await getTranslations("app.orders");
  const services = latest
    ? await orderServices(seat.client, latest.id) : [];
  // 5: no dates before payment, the start is not known
  const paid = latest?.state === "paid";
  const unpaid = rows.length > 0 && rows.every((o) => o.state !== "paid");
  // 2: before payment the one source of questions is the checklist
  const toAsk = unpaid ? answers[0]?.count ?? 0 : open;
  const closed = shut ? { title: ao("closedNew"),
    go: { href: "/client/plan", label: tOrders("seePlan") } } : null;
  const stages: Record<string, React.ReactNode> = Object.fromEntries(
    ["received", "in-progress", "delivered", "closed"]
      .map((k) => [k, ao(`stage.${k}` as never)]));
  if (now?.next === "pay") {
    stages[now.stage] = ps(now.code === "payment-failed"
      ? "payment-failed" : "awaiting-payment");
  }
  const due = now?.code === "answers-due" ? mine?.answers : undefined;
  if (due) stages["received"] = <AppHome id="answers-title" lang={lang} />;
  const order = latest && now ? { stage: now.stage,
  name: services.length
    ? <ServiceNames of={services} lang={lang} /> : null,
  job: latest.job, action: due ? { href: due.href,
    label: <AppHome id="answers-go" lang={lang} /> }
    : now.next === "pay" ? { label: tOrders("pay"),
    href: `/checkout/${seat.client}?order=${latest.id}` } : null,
  period: paid
    ? range(locale, latest.period.start, latest.period.end) : "" } : null;
  return <div className="app-rise">
    {unread ? <><h1 className="app-t-h1">{t("title")}</h1>
      <OrdersUnread again="/client" /></>
      : <HomeHero order={order} w={{ hello: t("hello", { name: first }),
        title: t("title"), lead: a("heroLead"),
        orderTitle: a("orderTitle"), stages, open: ao("openJob"),
        emptyTitle: a("noOrderTitle"), emptyLead: a("noOrderLead"),
        emptyAction: tOrders("seePlan") }} />}
    {rows.map((r) => truth.get(r.id)?.held).map((why, i) => why
      ? <Received key={i} why={why} /> : null)}
    {unread && waiting === 0 && !docs ? null
      : <HomeStatus waiting={waiting} openQuestions={toAsk} docs={docs}
        owed={owed} one={one} client={seat.client} step={step}
        steps={steps.length} closed={closed} waitingUs={waitingUs}
        answers={answers} studying={paid} />}
    <h2 className="app-t-h2 mb-3 mt-8">{a("places")}</h2>
    <div className="grid items-start gap-3 md:grid-cols-2">
      <Tile href="/client/waiting" Icon={Bell} title={t("waiting")}
        tone={onTiles > 0 ? "alert" : "quiet"}
        {...(unread ? {} : { badge: <Badge
          tone={onTiles > 0 ? "warn" : "neutral"}
          className="figure">{n(onTiles)}</Badge> })} />
      <Tile href={unpaid && answers[0] ? answers[0].href : "/client/chat"}
        Icon={CircleHelp} title={t("questions")}
        tone={toAsk > 0 ? "alert" : "quiet"}
        badge={<Badge tone={toAsk > 0 ? "warn" : "neutral"}
          data-testid="questions-count" className="figure">{n(toAsk)}</Badge>}
      />
      {/* accounts are connected after payment: nothing to do before */}
      {pay && unpaid ? null
        : <Tile href="/client/setup" Icon={ListChecks} title={t("setup")}
          badge={<Badge tone={done === 6 ? "ok" : "warn"}
            className="figure" dir="ltr">{`${n(done)} / ${n(6)}`}</Badge>} />}
      <Tile href="/client/figures" Icon={BarChart3} title={t("figures")}>
        {targets.length > 0
          ? <ul className="m-0 mt-3 grid list-none gap-2.5 p-0 pt-3
            shadow-[0_-1px_0_var(--app-line)]">
            {targets.map((c) => {
              const m = marketingFigureOfMeasure(c.measure);
              const read = figureRow(c, locale).read;
              return <li key={c.key}>
                <span className="flex items-center justify-between gap-2">
                  <span className="app-t-small">{m
                    && f.has(`measure.${m}`) ? f(`measure.${m}`)
                    : c.measure}</span>
                  {read ? <Status tone={TONE[c.standing] ?? "neutral"}>
                    {f(`standing.${c.standing}` as never)}</Status>
                    : null}</span>
                <FigureLine facts={c} locale={locale} /></li>;
            })}</ul> : null}
      </Tile>
      {adsShown ? <Tile href="/client/ads-figures" Icon={BarChart3}
        title={t("adsFigures")} /> : null}
      <Tile href="/client/plan" Icon={Tags}
        title={t(pay ? "plan" : "planFree")} />
      <Tile href="/client/orders" Icon={Receipt}
        title={t(pay ? "orders" : "ordersFree")} />
    </div>
    {timeline.ok ? [timeline.value, ...timeline.value.also ? [
      timeline.value.also] : []].map(({ also: _, order: id, job: _j,
      ended: _e, ...one }) => <OrderTimeline key={one.half ?? "one"}
        {...one} locale={locale} offer={truth.get(id ?? "")?.step
          ?? undefined} payWord={tOrders("pay")}
        owes={truth.get(id ?? "")?.answers}
        held={!!truth.get(id ?? "")?.held} />)
      : <Refusal code={timeline.code} message={timeline.message} />}
  </div>;
}
