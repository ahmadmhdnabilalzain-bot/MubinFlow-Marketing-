import "../../styles/home-look.css";
import { HomeViewer } from "../../components/client/home-viewer";
import { HomeMotion } from "../../components/client/home-motion";
import { RATIO } from "../../components/client/home-piece";
import { viewItems } from "../../components/client/home-items";
import { getLocale, getTranslations } from "next-intl/server";
import { Refusal } from "../../components/refusal";
import { Badge } from "../../components/app";
import { home as homeOf, orderNow, type Home }
  from "@payroll/marketing-client-api";
import { HomeFigures } from "../../components/client/home-figures";
import { HomeLead, HomeMonth, leadOf }
  from "../../components/client/home-month";
import { HomePlaces } from "../../components/client/home-places";
import { businessOf, homeMonth, homeTrend, monthOfWorks }
  from "../../server/data/home-month";
import { shownLang } from "../../../../../org/client-arabic/lines";
import { appLine } from "../../lib/app-lines";
import { isPayStep } from "../../lib/step-action";
import { StepWords } from "../../components/client/step-words";
import { moreWaiting } from "../../components/client/owed-cards";
import { OrdersUnread } from "../../components/client/orders-unread";
import { oneThing } from "../../components/client/one-thing";
import { HomeTrend } from "../../components/client/home-trend";
import { HomeHero } from "../../components/client/home-hero";
import { HomeStatus } from "../../components/client/home-status";
import { OrderTimeline } from "../../components/client/order-timeline";
import { timelineOfClient } from "../../server/data/mine-timeline";
import { range } from "../../lib/format";
import { answerable } from "../../server/answerable";
import { readApi } from "../../server/api-call";
import { requireClientPerson } from "../../server/seat";
import { paymentsOn } from "../../server/flags";
import { count } from "../../lib/format";
import { isLocale } from "../../i18n/config";
import { adsShownFor } from "../../server/ads-figures";
import { docLine } from "../../components/client/doc-words";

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
  const { rows, truth, owed, steps, unread } = more;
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
    && !payable(latest.id);
  const onTiles = waiting + owed.length + steps.length + (docs ? 1 : 0);
  const one = onTiles === 1 && waiting === 1 ? await oneThing(seat) : null;
  const ps = await getTranslations("me.plan.orderState");
  const now = latest ? orderNow({ payment: latest.state, job: latest.job,
    kinds: [latest.stage], paymentsOn: pay,
    payable: payable(latest.id) }) : null;
  const ao = await getTranslations("app.orders");
  // the client knows the service's name, not our tier names
  const service = (await getTranslations("shell"))("brand");
  const closed = shut ? { title: ao("closedNew"),
    go: { href: "/client/plan", label: tOrders("seePlan") } } : null;
  const stages = Object.fromEntries(["received", "in-progress",
    "delivered", "closed"].map((k) => [k, ao(`stage.${k}` as never)]));
  if (now?.next === "pay") {
    stages[now.stage] = ps(now.code === "payment-failed"
      ? "payment-failed" : "awaiting-payment");
  }
  const order = latest && now ? { tier: service, stage: now.stage,
  job: latest.job, action: now.next === "pay" ? { label: tOrders("pay"),
    href: `/checkout/${seat.client}?order=${latest.id}` } : null,
  period: range(locale, latest.period.start, latest.period.end) } : null;
  const month = await homeMonth(seat, seat.client, rows);
  const business = await businessOf(seat, seat.client);
  const setup = await getTranslations("me.setup");
  const monthName = monthOfWorks(lang, month.ok ? month.value : []);
  const due = month.ok ? month.value.filter((w) => w.waits
    && w.shape !== "page") : [];
  const posts = due[0] ? { n: due.length, href: due[0].href } : null;
  const badge = (tone: "warn" | "neutral" | "ok", text: string,
    more: Record<string, string> = {}) => <Badge tone={tone}
    className="figure" {...more}>{text}</Badge>;
  const trend = await homeTrend(seat, seat.client);
  const works = month.ok ? month.value : [];
  const lead = leadOf(works);
  const words = { title: monthName, website: setup("website"),
    waiting: appLine("social", "month.status.waiting", lang),
    film: appLine("social", "month.film", lang),
    held: shownLang(lang, "social.month.film") };
  const ui = (id: string) => appLine("ui-words", id, lang);
  // the home is wider than the other pages' column
  // the home's width follows how wide the month's row is
  const row = works.filter((w) => w !== lead)
    .reduce((sum, w) => sum + RATIO[w.shape], 0);
  return <div className="home-look home-wide"
    >
    {/* the header above takes the same width as the page */}
    {row ? <style>{`.app-scope{--row-sum:${row}}`}</style> : null}
    <HomeMotion />
    <HomeViewer words={{ close: ui("close"), previous: ui("previous"),
      next: ui("next"), play: ui("play"), pause: ui("pause") }}
      items={viewItems(works, words, locale,
        { waits: a("needsAction"), open: monthName })} />
    <div className={lead ? "home-top" : "flex flex-col gap-6"}>
      <div className={lead ? "home-side" : "flex min-w-0 flex-col gap-5"}>
        {unread ? <><h1 className="app-t-h1">{t("title")}</h1>
          <OrdersUnread again="/client" /></>
          : <HomeHero order={order} heading={lead && business
            ? <>{monthName}<span className={"block text-[0.7em] "
              + "text-app-text-2"}><bdi>{business}</bdi></span></> : null} w={{
            hello: t("hello", { name: first }),
            title: t("title"), lead: a("heroLead"),
            orderTitle: a("orderTitle"), stages, open: ao("openJob"),
            emptyTitle: a("noOrderTitle"), emptyLead: a("noOrderLead"),
            emptyAction: tOrders("seePlan") }} />}
        {unread && waiting === 0 && !docs ? null
          : <HomeStatus waiting={waiting} openQuestions={open} docs={docs}
            owed={owed} one={one} client={seat.client} step={step}
            steps={steps.length} closed={closed} waitingUs={waitingUs}
            posts={posts} />}
      </div>
      {lead ? <div className="order-first min-w-0 lg:order-none
        lg:col-start-1 lg:row-start-1">
        <HomeLead w={lead} words={words} locale={locale} /></div> : null}
      <div className="home-beside min-w-0">
        {!trend.ok ? <Refusal code={trend.code} message={trend.message} />
          : trend.value ? <HomeTrend trend={trend.value} locale={lang}
            name={f.has(`measure.${trend.value.measure}`)
              ? f(`measure.${trend.value.measure}`)
              : trend.value.measure} /> : null}
      </div>
      <div className="home-under min-w-0">
    {month.ok ? <HomeMonth works={works.filter((w) => w !== lead)}
      words={words} locale={locale} />
      : <Refusal code={month.code} message={month.message} />}
      </div>
    </div>
    <div className="home-scroll">
    <HomeFigures targets={targets} locale={lang} words={{
      title: t("figures"),
      name: (m) => f.has(`measure.${m}`) ? f(`measure.${m}`) : m,
      standing: (x) => f(`standing.${x}` as never) }} />
    </div>
    <div className="home-scroll">
    <HomePlaces title={a("places")} places={[
      { href: "/client/waiting", title: t("waiting"),
        ...(unread || (posts && onTiles === 0) ? {} : {
          badge: badge(onTiles > 0 ? "warn" : "neutral", n(onTiles)) }) },
      { href: "/client/chat", title: t("questions"),
        badge: badge(open > 0 ? "warn" : "neutral", n(open),
          { "data-testid": "questions-count" }) },
      { href: "/client/setup", title: t("setup"),
        badge: <span dir="ltr">{badge(done === 6 ? "ok" : "warn",
          `${n(done)} / ${n(6)}`)}</span> },
      ...adsShown ? [{ href: "/client/ads-figures",
        title: t("adsFigures") }] : [],
      { href: "/client/plan", title: t(pay ? "plan" : "planFree") },
      { href: "/client/orders", title: t(pay ? "orders" : "ordersFree") },
    ]} />
    </div>
    <details className="home-scroll mt-10">
      <summary className={"app-focus flex min-h-11 cursor-pointer "
        + "items-center text-[1.0625rem] font-semibold"}>
        {a("orderTitle")}</summary>
    {timeline.ok ? [timeline.value, ...timeline.value.also ? [
      timeline.value.also] : []].map(({ also: _, order: id, job: _j,
      ended: _e, ...one }) => <OrderTimeline key={one.half ?? "one"}
        {...one} locale={locale} offer={truth.get(id ?? "")?.step
          ?? undefined} payWord={tOrders("pay")} />)
      : <Refusal code={timeline.code} message={timeline.message} />}
    </details>
  </div>;
}
