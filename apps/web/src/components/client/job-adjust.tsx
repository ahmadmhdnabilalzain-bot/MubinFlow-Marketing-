// The talk about the build, and (where payments are on) the paid
// new orders. The new orders, and the actions that quote and pay
// for them, are read only when payments are on: with payments off the
// page never imports them and no price can show (LEDGER 4qq).
import { getLocale, getTranslations } from "next-intl/server";
import type { JobView } from "../../server/data/mine-job";
import { amount2 } from "../../lib/format";
import { Card, CardHeader, Field, Textarea } from "../app";
import { cn } from "../../lib/cn";
import { Submit } from "./submit";
import { adjustSay } from "../../app/client/job/[job]/actions";

const Hidden = ({ job }: { job: string }) =>
  <input type="hidden" name="job" value={job} />;

export async function JobAdjust({ v, job, orders }: { v: JobView;
  job: string; orders?: React.ReactNode }) {
  const t = await getTranslations("me.job");
  const a = await getTranslations("app.job");
  return <Card data-testid="adjust">
    <CardHeader level={2} title={t("adjust.title")}
      hint={a("adjustLead")} />
    <ul className="m-0 grid list-none gap-3 p-0">{v.chat.map((x, i) =>
      <li key={i} data-testid="turn" data-from={x.from} className={cn(
        "max-w-[88%] rounded-app-card px-4 py-3",
        x.from === "client" ? "justify-self-end bg-app-ink "
          + "text-app-on-ink" : "justify-self-start bg-app-sunken")}>
        <p className="app-t-caption !text-current opacity-75">
          {t(x.from === "client" ? "adjust.you" : "adjust.agent")}</p>
        <p className="app-t-body mt-0.5 !text-current" dir="auto">
          {x.text}</p></li>)}</ul>
    {v.approval ? null : <form action={adjustSay}
      className="mt-4 grid gap-3"><Hidden job={job} />
      <Field id="words" label={t("adjust.say")}>
        <Textarea name="words" /></Field>
      <Submit className="w-full sm:w-auto sm:justify-self-start">
        {t("adjust.send")}</Submit></form>}
    {orders}
  </Card>;
}

/** The new orders with a price: loaded only when payments are on. */
export async function JobRequestRoutings({ v, job }: { v: JobView;
  job: string }) {
  const { payChange, quoteChange, startChange } = await import(
    "../../app/client/job/[job]/actions");
  const t = await getTranslations("me.job");
  const lang = (await getLocale()) === "ar" ? "ar" : "en";
  return <>{v.requestRoutings.map((c) => <div key={c.n}
    data-testid="request-routing" data-state={c.state}
    className="mt-4 rounded-app-control bg-app-sunken p-4">
    <p className="app-t-label">{t("change.title", { n: c.n })}</p>
    <p className="app-t-body mt-1" dir="auto">{c.request}</p>
    <p className="app-t-small mt-1" data-testid="change-state">
      {t(`change.${c.state}` as never,
        { price: amount2(lang, (c.priceFils ?? 0) / 100) } as never)}</p>
    <div className="mt-3 flex flex-wrap gap-2">
      {c.state === "awaiting-quote" ? <form action={quoteChange}>
        <Hidden job={job} /><input type="hidden" name="n" value={c.n} />
        <Submit variant="secondary">{t("change.askPrice")}</Submit>
      </form> : null}
      {c.state === "quoted" ? <form action={payChange}>
        <Hidden job={job} /><input type="hidden" name="n" value={c.n} />
        <Submit>{t("change.pay")}</Submit></form> : null}
      {c.state === "quoted" || c.state === "paid" ? <form
        action={startChange}><Hidden job={job} />
        <input type="hidden" name="n" value={c.n} />
        <Submit variant="secondary">{t("change.start")}</Submit></form>
        : null}
    </div></div>)}</>;
}
