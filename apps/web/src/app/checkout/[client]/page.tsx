import { getLocale, getTranslations } from "next-intl/server";
import { isLocale } from "../../../i18n/config";
import { DOT, num, range } from "../../../lib/format";
import { uaeDayAt } from "../../../lib/uae-day";
import { SERVICE_CHATS, serviceChat } from
  "../../../lib/service-chats";
import { payMend } from "../../../lib/pay-mend";
import Link from "next/link";
import {
  Card, Frame, Problem,
} from "../../../components/signup/frame";
import { Progress, Questions } from
  "../../../components/signup/study";
import { askLabel } from "../../../lib/ask-label";
import { noticeLines } from "../../../lib/notice-lines";
import { PayStep } from "../../../components/signup/pay-step";
import { SeoGeoNote } from "../../../components/client/seo-geo-note";
import { lineNamer } from "../../../lib/line-text";
import { waitingFor } from "../../../server/data/waiting";
import { clientWorld } from "../../../server/signup";
import { seatForClient } from "../../../server/signup-seat";
import { chooseTier, startPayment } from "./actions";
import { pageTitle } from "../../../lib/page-title";

/** The order that stands for the one asked for. */
function newestOf(all: { id: string; replacedBy?: string | undefined }[],
  id: string | undefined): string | undefined {
  let at = id;
  const seen = new Set<string>();
  while (at !== undefined && !seen.has(at)) {
    seen.add(at);
    const next = all.find((o) => o.id === at)?.replacedBy;
    if (next === undefined) break;
    at = next;
  }
  return at;
}

export const generateMetadata = pageTitle("checkoutClient");

export default async function Checkout({ params, searchParams }: {
  params: Promise<{ client: string }>;
  searchParams: Promise<Record<string, string | undefined>> }) {
  const { client } = await params;
  const seat = await seatForClient(client);
  const q = await searchParams;
  const w = await clientWorld();
  const t = await getTranslations("signup.checkout");
  // held in English until their Arabic passes the gate (4wa)
  const held = await getTranslations("signup.checkoutHeld");
  const change = await getTranslations("signup.change");
  const a = await w.book.account(client);
  const every = await w.book.orders(client);
  // an order another one replaced is never offered for payment: a link
  // to it shows the order that took its place
  const all = every.filter((o) => o.replacedBy === undefined);
  const asked = newestOf(every, q.order);
  // a job asks for payment of its own order by id (LEDGER 4lt)
<<<<<<< HEAD
  const order = all.find((o) => o.id === asked && o.tier !== "study")
    ?? all.filter((o) => o.tier !== "study" && o.tier !== "change").at(-1);
  const study = all.find((o) => o.tier === "study");
  // no service on record: no price and no name until the chat asks (4tz)
  const unnamed = !!order && order.state !== "paid" && !order.held
    && !(order.service ?? order.orderedServices?.[0]);
  const fee = await w.studyFee();
  const started = await w.study(client);
  const progress = started.ok ? await w.progress(client) : null;
  const asks = started.ok ? await waitingFor(seat, client) : null;
||||||| merged common ancestors
  const order = all.find((o) => o.id === asked && o.tier !== "study")
    ?? all.filter((o) => o.tier !== "study" && o.tier !== "change").at(-1);
  const study = all.find((o) => o.tier === "study");
  const fee = await w.studyFee();
  const started = await w.study(client);
  const progress = started.ok ? await w.progress(client) : null;
  const asks = started.ok ? await waitingFor(seat, client) : null;
=======
  const order = all.find((o) => o.id === asked)
    ?? all.filter((o) => o.tier !== "change").at(-1);
  const progress = await w.progress(client);
  const asks = await waitingFor(seat, client);
>>>>>>> origin/claude/w-fourth-join
  const names = await w.flow.tierNames(client);
  const gate = await w.spend(client);
  const paying = order ? await w.flow.payState(client, order.id)
    : { ok: false as const, code: "no-order" };
  const aed = (f: number) => w.fromFils(f);
  const raw = await getLocale();
  const chosen = serviceChat(q["service"] ?? "website")?.intake
    ?? "website";
  const locale = isLocale(raw) ? raw : "en";
  const name = await lineNamer();
  return <Frame title={a?.business ? t("title", { business: a.business })
      : t("titleNoName")}
    lead={t("lead")}>
    {q.error ? <Problem code={q.error} /> : null}
    {asked !== undefined && asked !== q.order
      ? <Problem code="order-replaced" /> : null}
    {w.provider === "stripe" ? <p className="text-xs text-ink-3"
      data-testid="provider">{t("provider.stripe")}</p> : null}
<<<<<<< HEAD
    {order?.notices.filter((n) => !(n.kind === "held"
      && n.at === order.held?.at)).map((n, i) => <p key={i} role="status"
      className="rounded-xl bg-wash px-4 py-3 text-sm">{n.text}</p>)}
    {study && fee !== null ? <StudyFee client={client} order={study}
      fee={w.showAed(fee)} /> : null}
    {progress ? <Progress p={progress} /> : null}
    {asks?.ok ? <Questions rows={asks.value.filter(
||||||| merged common ancestors
    {order?.notices.map((n, i) => <p key={i} role="status"
      className="rounded-xl bg-wash px-4 py-3 text-sm">{n.text}</p>)}
    {study && fee !== null ? <StudyFee client={client} order={study}
      fee={w.showAed(fee)} /> : null}
    {progress ? <Progress p={progress} /> : null}
    {asks?.ok ? <Questions rows={asks.value.filter(
=======
    {noticeLines(order?.notices ?? []).map((n) => <p key={n} role="status"
      className="rounded-xl bg-wash px-4 py-3 text-sm">{n}</p>)}
    <Progress p={progress} />
    {asks.ok ? <Questions rows={asks.value.filter(
>>>>>>> origin/claude/w-fourth-join
      (x) => x.for === "client").map((x) => askLabel(x))} /> : null}
    <Card>{names.length === 0 ? <p>{t("noTiers")}</p>
      : <form action={chooseTier} className="flex flex-col gap-2">
      <input type="hidden" name="client" value={client} />
      <label className="grid gap-1 text-sm">{held("start")}
        <input type="date" name="start" required dir="ltr"
          defaultValue={uaeDayAt()} min={uaeDayAt()}
          className="min-h-11 rounded-xl border border-line px-3" />
      </label>
      <label className="grid gap-1 text-sm">{held("days")}
        <input type="number" name="days" required min={1} max={366}
          step={1} inputMode="numeric" dir="ltr"
          className="min-h-11 rounded-xl border border-line px-3" />
      </label>
      <fieldset className="grid gap-1 text-sm" data-testid="services">
        <legend>{held("servicePick")}</legend>
        {SERVICE_CHATS.filter((x) => x.launch && x.intake).map((x) =>
          <label key={x.id} className="flex min-h-11 items-center gap-2">
            <input type="radio" name="service" value={x.intake!} required
              defaultChecked={x.intake === chosen} />
            {x.name[locale === "ar" ? "ar" : "en"]}</label>)}
      </fieldset>
      {order && order.state !== "paid" && !order.held ? <fieldset
        className="grid gap-1 text-sm" data-testid="changes">
        <legend>{change("title")}</legend>
        {[["own", order.id], ["more", "new"]].map(([k, v]) => <label
          key={k} className="flex min-h-11 items-center gap-2">
          <input type="radio" name="changes" value={v} required />
          {change(k as "own" | "more")}</label>)}
      </fieldset> : null}
      {names.map((n) => <button key={n} name="tier" value={n}
        className={"min-h-11 rounded-xl border border-line px-3 "
          + "text-start hover:bg-wash"}>{t(`tier.${n}` as never)}
      </button>)}
    </form>}</Card>
    {unnamed ? <Card data-testid="order">
      <PayStep client={client} order={order!.id} action={startPayment}
        waiting="list-not-complete"
        mend={payMend("list-not-complete", "", order!.id)} />
    </Card> : order ? <Card data-testid="order">
      <h2 className="text-lg font-semibold">
        {order.tier === "change" ? held("tierChange")
          : t(`tier.${order.tier}` as never)}{DOT}
        <span>{range(locale, order.period.start, order.period.end)}</span>
        </h2>
      {!w.shows(order) ? <p className="mt-3 text-sm"
        data-testid="price-later">{held("priceLater")}</p>
      : <table className="mt-3 w-full text-sm"><tbody>
        {order.lines.map((l, i) => <tr key={i}
          className="border-t border-line">
          <td className="py-1.5">{name(l.description)}
            <SeoGeoNote description={l.description} /></td>
          <td className="text-end" dir="ltr">
            {num(locale, l.quantity)} × {aed(l.unitFils)}
          </td>
          <td className="text-end" dir="ltr">{aed(l.netFils)}</td></tr>)}
        <tr className="border-t border-line font-semibold">
          <td colSpan={2}>{t("total")}</td>
          <td className="text-end" dir="ltr" data-testid="gross">
            {aed(order.grossFils)}</td></tr></tbody></table>}
      {order.state === "paid" ? <p className="mt-3" role="status">
        {t("paid")} <Link className="underline"
          href={`/invoices/${client}`}>{t("invoices")}</Link></p>
        : <PayStep client={client} order={order.id} action={startPayment}
<<<<<<< HEAD
          received={order.held?.why}
          waiting={paying.ok ? null : paying.code}
          missing={paying.ok ? undefined
            : (paying as { message?: string }).message}
          mend={paying.ok ? null : payMend(paying.code, order.service
            ?? order.orderedServices?.[0] ?? "", order.id)} />}
      {!gate.ok && !order.held ? <p className="mt-2 text-xs text-ink-3"
||||||| merged common ancestors
          waiting={paying.ok ? null : paying.code} />}
      {!gate.ok ? <p className="mt-2 text-xs text-ink-3"
=======
          waiting={paying.ok ? null : paying.code}
          service={order.service}
          missing={paying.ok ? undefined
            : (paying as { message?: string }).message} />}
      {!gate.ok ? <p className="mt-2 text-xs text-ink-3"
>>>>>>> origin/claude/w-fourth-join
        data-testid="gate">{t("held")}</p> : null}
    </Card> : null}
  </Frame>;
}
