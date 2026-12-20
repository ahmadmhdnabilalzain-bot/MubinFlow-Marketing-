import { getLocale, getTranslations } from "next-intl/server";
import Link from "next/link";
import { Refusal } from "../../../../components/refusal";
import { Button } from "../../../../components/ui/button";
import { Card } from "../../../../components/ui/card";
import { Area, Field, Input } from "../../../../components/client/form";
import { jobOf } from "../../../../server/data/mine-job";
import { requireClientPerson } from "../../../../server/seat";
import { JobProgress } from "../../../../components/client/job-progress";
import { JobQuality } from "../../../../components/client/job-quality";
import { JobStaging } from "../../../../components/client/job-staging";
import { AssistedPaths } from "../../../../components/client/assisted-paths";
import { pageTitle } from "../../../../lib/page-title";
import {
  MARKETING_ROUNDS_TEXT, marketingRoundLine,
} from "@payroll/contract";
import { amount2 } from "../../../../lib/format";
import {
  adjustSay, approveFinal, askChange, checkConnected, connectCloudflare,
  payChange, quoteChange, saveHosting, startChange,
} from "./actions";

export const generateMetadata = pageTitle("clientJob");
const HOSTS = ["cloudflare", "uae-registrar", "godaddy", "other",
  "none-yet"] as const;

/** A website job: payment of its own order, then hosting, changes and
 * the final approval (LEDGER 4lo). */
export default async function JobPage({ params, searchParams }: {
  params: Promise<{ job: string }>;
  searchParams: Promise<Record<string, string | undefined>> }) {
  const { job } = await params;
  const q = await searchParams;
  const seat = await requireClientPerson();
  const t = await getTranslations("me.job");
  const lang = (await getLocale()) === "ar" ? "ar" : "en";
  const r = await jobOf(seat, seat.client, job, undefined, lang);
  if (!r.ok) return <Refusal code={r.code} message={r.message} />;
  const v = r.value;
  const ts = await getTranslations("me.jobProgress.staging");
  const labels = Object.fromEntries(["title", "lead", "open", "phone",
    "desktop", "english", "arabic", "frame", "note"].map((k) =>
    [k, ts(k as never)])) as Parameters<typeof JobStaging>[0]["labels"];
  const hidden = <input type="hidden" name="job" value={job} />;
  return <div className="rise grid gap-4">
    <h1 className="text-3xl font-semibold tracking-tight">{v.job.title}</h1>
    {q.e ? <Refusal code={q.e} message={q.m ?? ""} /> : null}
    {q.r === "ok" ? <p role="status" className={
      "rounded-xl bg-wash px-4 py-3 text-sm"}>{t("saved")}</p> : null}
    <JobProgress rows={v.stage.rows} expected={v.stage.expected}
      paid={v.paid} />
    {v.staging ? <JobStaging staging={v.staging} labels={labels} />
      : null}
    <JobQuality checks={v.quality} />
    <Card data-testid="pay">
      <h2 className="text-lg font-semibold">{t("pay.title")}</h2>
      {v.paid ? <p data-testid="paid">{t("pay.paid")}</p> : <>
        <p>{v.order ? t("pay.ask") : t("pay.noOrder")}</p>
        {v.order ? <Link data-testid="pay-link" className={
          "mt-2 flex min-h-11 items-center font-medium text-accent"}
        href={`/checkout/${seat.client}?order=${v.order}`}>
          {t("pay.link")}</Link> : null}</>}
      <p className="mt-2 text-sm text-ink-2" data-testid="build">
        {v.gate.ok ? t("build.ready") : t(`build.${v.gate.code === "unpaid"
          ? "unpaid" : "waiting"}` as never)}</p>
    </Card>
    <Card data-testid="hosting">
      <h2 className="text-lg font-semibold">{t("hosting.title")}</h2>
      {v.hosting ? <p data-testid="hosting-done">{t("hosting.done",
        { host: t(`host.${v.hosting.host}` as never) })}</p> : null}
      {v.hosting?.host === "none-yet" ? <ol data-testid="buy-steps"
        className="mt-2 list-decimal ps-5 text-sm">
        {v.steps.map((s) => <li key={s.id}>{lang === "ar" ? s.ar : s.en}
          {s.id === "zip" && v.delivery ? ` (${v.delivery.name})` : ""}</li>)}
      </ol> : null}
      {v.next?.kind === "connect" ? <div data-testid="connect"
        className="mt-3 text-sm">
        <p className="font-medium">{t("connect.title",
          { provider: v.next.provider })}</p>
        {v.next.guide.ready && v.next.guide.holding
          ? <p data-testid="guide-holding" lang="ar" dir="rtl">
            {v.next.guide.holding}</p> : null}
        {v.next.guide.ready ? <ol data-testid="guide" dir="auto"
          className="mt-1 list-decimal ps-5">{v.next.guide.steps.map((x) =>
            <li key={x.n}>{x.text}<span data-testid="picture-slot"
              data-screen={x.screen} className="block text-xs text-ink-3">
              {t("connect.picture")}</span></li>)}</ol>
          : <p data-testid="guide">{t("connect.guideNeeded",
            { provider: v.next.provider })}</p>}
        {v.next.route?.url ? <a href={v.next.route.url} dir="ltr"
          data-testid="grant-link" className={
            "flex min-h-11 items-center font-medium text-accent"}>
          {t("connect.link")}</a> : null}
        <ol dir="auto" className="mt-1 list-decimal ps-5">
          {(v.next.route?.steps ?? []).map((x) => <li key={x}>{x}</li>)}
        </ol>
        {v.next.route?.agentActs && v.next.route.method === "scoped-token"
          && v.grant?.state !== "ended" ? <form action={connectCloudflare}
            data-testid="token-form" className="mt-3 grid gap-3">{hidden}
          <Field label={t("token.label")}>
            <Input name="token" type="password" dir="ltr" required
              autoComplete="off" /></Field>
          <p className="text-xs text-ink-3">{t("token.hint")}</p>
          <Field label={t("token.hours")}>
            <select name="hours" className={
              "min-h-11 w-full rounded-xl border border-line bg-card px-3"}>
              <option value="24">{t("token.h24")}</option>
              <option value="open">{t("token.open")}</option></select>
          </Field>
          <Button>{t("token.send")}</Button></form> : null}
        {v.grant?.state === "ended" ? <p data-testid="token-delete"
          className="mt-3 text-sm">{t("token.deleted")}
          {" "}{v.grant.advice}</p> : null}
        <AssistedPaths v={v} job={job} />
        <form action={checkConnected} className="mt-2">{hidden}
          <input type="hidden" name="lang" value={lang} />
          <Button>{t("connect.done")}</Button></form>
      </div> : null}
      <form action={saveHosting} className="mt-3 grid gap-3">
        {hidden}
        <Field label={t("hosting.host")}><select name="host" className={
          "min-h-11 w-full rounded-xl border border-line bg-card px-3"}>
          {HOSTS.map((h) => <option key={h} value={h}>
            {t(`host.${h}` as never)}</option>)}</select></Field>
        <Field label={t("hosting.registrar")}>
          <Input name="registrar" /></Field>
        <Field label={t("hosting.domain")}>
          <Input name="domain" dir="ltr" /></Field>
        <Button>{t("hosting.save")}</Button>
      </form>
    </Card>
    <Card data-testid="changes">
      <h2 className="text-lg font-semibold">{t("changes.title")}</h2>
      <p className="text-sm text-ink-2" data-testid="rounds-included">
        {MARKETING_ROUNDS_TEXT.included[lang]}</p>
      <ul className="text-sm">{v.rounds.map((x) => <li key={x.round}
        data-testid="round">{marketingRoundLine(x.round)[lang]}: {x.request}
        {" "}· {x.done ? t("changes.done") : t("changes.open")}</li>)}</ul>
      <form action={askChange} className="mt-3 grid gap-3">
        {hidden}
        <Field label={t("changes.ask")}><Area name="request" /></Field>
        <Button>{t("changes.send")}</Button>
      </form>
    </Card>
    {v.built > 0 ? <Card data-testid="adjust">
      <h2 className="text-lg font-semibold">{t("adjust.title")}</h2>
      <ul className="grid gap-1 text-sm">{v.chat.map((x, i) => <li key={i}
        data-testid="turn" data-from={x.from}>
        <b>{t(x.from === "client" ? "adjust.you" : "adjust.agent")}:</b>
        {" "}{x.text}</li>)}</ul>
      {v.approval ? null : <form action={adjustSay}
        className="mt-3 grid gap-3">{hidden}
        <Field label={t("adjust.say")}><Area name="words" /></Field>
        <Button>{t("adjust.send")}</Button></form>}
      {v.changeOrders.map((c) => <div key={c.n} data-testid="change-order"
        data-state={c.state} className="mt-3 text-sm">
        <p>{t("change.title", { n: c.n })}: {c.request}</p>
        <p data-testid="change-state">{t(`change.${c.state}` as never,
          { price: amount2(lang, (c.priceFils ?? 0) / 100) } as never)}</p>
        {c.state === "awaiting-quote" ? <form action={quoteChange}>
          {hidden}<input type="hidden" name="n" value={c.n} />
          <Button>{t("change.askPrice")}</Button></form> : null}
        {c.state === "quoted" ? <form action={payChange}>
          {hidden}<input type="hidden" name="n" value={c.n} />
          <Button>{t("change.pay")}</Button></form> : null}
        {c.state === "quoted" || c.state === "paid" ? <form
          action={startChange}>{hidden}
          <input type="hidden" name="n" value={c.n} />
          <Button>{t("change.start")}</Button></form> : null}
      </div>)}
    </Card> : null}
    <Card data-testid="approval">
      <h2 className="text-lg font-semibold">{t("approve.title")}</h2>
      {v.approval ? <p data-testid="approved">{t("approve.done",
        { v: v.approval.version })}</p> : <form action={approveFinal}>
        {hidden}<Button>{t("approve.button")}</Button></form>}
      <p className="mt-2 text-sm text-ink-2" data-testid="live">
        {v.live ? t(v.live.passed ? "live.passed" : "live.failed",
          { domain: v.live.domain }) : t("live.none")}</p>
    </Card>
  </div>;
}
