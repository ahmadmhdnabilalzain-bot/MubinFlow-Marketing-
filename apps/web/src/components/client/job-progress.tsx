import { AppHome } from "./app-home-line";
import { getLocale, getTranslations } from "next-intl/server";
import Link from "next/link";
import { Check } from "lucide-react";
import { Card, CardHeader } from "../app";
import { appLine } from "../../lib/app-lines";
import { cn } from "../../lib/cn";
import { minutesWords, type Progress } from "../../lib/job-clock";
import type { Stage, StageRow } from "../../lib/job-stage";
import { AutoRefresh } from "./auto-refresh";

/** Where the job stands, in six plain steps, the current one marked.
 * The steps run down the page in a list, so the order reads the same
 * in English and in Arabic; the line between them flips with it. */
export async function JobProgress({ rows, progress, paid, payHref,
  paymentsOn = true, ended, noOrder = false, answers }:
  { rows: StageRow[]; progress: Progress;
    paid: boolean; payHref?: string | undefined;
    paymentsOn?: boolean | undefined;
    /** The job is over: nothing runs and no time is left. */
    ended?: "delivered" | "closed" | undefined;
    /** The job names no order: there is nothing to pay. */
    noOrder?: boolean | undefined;
    /** What is owed before the order can be paid. */
    answers?: { count: number; href: string } | undefined }) {
  const t = await getTranslations("me.jobProgress");
  const lang = (await getLocale()) === "ar" ? "ar" : "en";
  const held = (k: string) => appLine("app-client-job", k, lang);
  const home = (id: string) => <AppHome id={id} lang={lang} />;
  // payments off, or nothing to pay: we have the order, no more
  const idle = !paid && !ended && (!paymentsOn || noOrder || !!answers);
  const owed = !paid && paymentsOn && !idle;
  const pt = await getTranslations("me.job.pay");
  const os = await getTranslations("me.plan.orderState");
  const ao = await getTranslations("app.orders");
  const running = !ended && progress.current !== "ready"
    && progress.current !== "live" && paid;
  const label = (s: Stage) => s === "paid" && answers
    ? home("answers-title") : s === "paid" && idle
    ? ao("stage.received") : s === "paid" && owed
    ? os("awaiting-payment") : t(`stage.${s}` as never);
  const over = ended === "closed" ? ao("closedNew")
    : ended ? ao("stage.delivered") : null;
  const note = (s: Stage) => over ? over : s === "paid" && answers
    ? <><AppHome id="answers-lead" lang={lang}
      vars={{ n: answers.count }} />
      {" "}<Link data-testid="stage-action" href={answers.href}
        className="inline-flex min-h-11 items-center underline">
        {home("answers-go")}</Link></>
    : s === "paid" && idle
    ? appLine("app-home", "not-started", lang)
    : s === "paid" && owed ? <>{pt("ask")}
    {payHref ? <> <Link data-testid="stage-action" href={payHref}
      className="inline-flex min-h-11 items-center underline">
      {pt("link")}</Link></> : null}</>
    : progress.held && paid ? <span dir="auto">{held("held-note")}</span>
      : t(`note.${s}` as never);
  return <Card data-testid="progress">
    <CardHeader level={2} title={t("title")} />
    {running ? <AutoRefresh seconds={5} /> : null}
    {over || idle ? null
      : <Bar p={progress} t={t as never} unpaid={owed}
      held={progress.held && paid ? held("held-step") : null} />}
    <ol className="m-0 list-none p-0">{rows.map((r, i) =>
      <li key={r.stage} data-testid="stage" data-stage={r.stage}
        data-state={r.state}
        aria-current={r.state === "current" ? "step" : undefined}
        className="relative flex gap-3 pb-5 last:pb-0">
        {i < rows.length - 1 ? <span aria-hidden className={cn(
          "absolute start-3 top-6 -bottom-0 w-px -translate-x-1/2 "
          + "rtl:translate-x-1/2", r.state === "done"
          ? "bg-app-ink" : "bg-app-line-strong")} /> : null}
        <span aria-hidden className={cn("grid size-6 shrink-0 "
          + "place-items-center rounded-full", r.state === "done"
          ? "bg-app-ink text-app-on-ink" : "bg-app-surface "
            + (r.state === "current" ? "shadow-app-ring-focus"
              : "shadow-app-ring-strong"))}>
          {r.state === "done" ? <Check size={14} strokeWidth={2.5} />
            : r.state === "current" ? <span className={
              "size-2 rounded-full bg-app-mark"} /> : null}</span>
        <span className="min-w-0 flex-1 pt-0.5">
          <span className={cn("app-t-label block", r.state === "next"
            && "text-app-text-3")}>{label(r.stage)}
            {r.state === "done" ? <span className="sr-only">
              {" "}{t("done")}</span> : null}</span>
          {r.state === "current" ? <span data-testid="stage-note"
            className="app-t-small mt-0.5 block">{note(r.stage)}
            </span> : null}
        </span></li>)}</ol>
  </Card>;
}

type T = (k: string, v?: Record<string, string | number>) => string;

/** The bar: the step in plain words, steps done of total, the time
 * left in minutes or hours. A step that runs long is never a failure:
 * the client reads that it takes a little longer. */
function Bar({ p, t, held, unpaid }:
  { p: Progress; t: T; held: string | null; unpaid: boolean }) {
  const w = minutesWords(p.left);
  const left = p.current === "live" || p.current === "ready"
    || p.waiting || held || unpaid ? null
    : p.slower || p.left === 0 ? t("slower")
      : w.hours === 0 ? t("leftMinutes", { n: w.minutes })
        : t("leftHours", { h: w.hours, m: w.minutes });
  return <div data-testid="bar" className="mb-4 grid gap-1.5">
    <p className="app-t-label m-0" data-testid="bar-step">
      {p.waiting ? t("yourTurn") : held
        ? <span dir="auto">{held}</span> : t(`doing.${p.current}`)}</p>
    <div role="progressbar" aria-valuemin={0} aria-valuemax={100}
      aria-valuenow={p.percent} aria-label={t("title")}
      className="h-2 overflow-hidden rounded-full bg-app-line-strong">
      <div data-testid="bar-fill" className="h-full bg-app-ink"
        style={{ width: `${p.percent}%` }} /></div>
    <p className="app-t-small m-0 flex justify-between gap-3">
      <span data-testid="bar-count">{t("count",
        { done: p.done, total: p.total })}</span>
      {left ? <span data-testid="bar-left">{left}</span> : null}</p>
  </div>;
}
