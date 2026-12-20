// The smaller cards of the client's job page: payment (only where
// payments are on), the changes asked for, and the final approval.
import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { MARKETING_REVISION_ROUNDS } from "@payroll/contract";
import type { JobView } from "../../server/data/mine-job";
import { Badge, Card, CardHeader, Status, Textarea, Field, Button }
  from "../app";
import { Submit } from "./submit";
import { approveFinal, askChange } from
  "../../app/client/job/[job]/actions";

type P = { v: JobView; job: string; client: string };
const Hidden = ({ job }: { job: string }) =>
  <input type="hidden" name="job" value={job} />;

/** Payment of the job's own order. Only shown where payments are on. */
export async function JobPay({ v, client }: P) {
  const t = await getTranslations("me.job");
  return <Card data-testid="pay">
    <CardHeader level={2} title={t("pay.title")} action={v.paid
      ? <span data-testid="paid"><Status tone="ok">{t("pay.paid")}
      </Status></span> : undefined} />
    {v.paid ? null : <>
      <p className="app-t-body">{v.order ? t("pay.ask")
        : t("pay.noOrder")}</p>
      {v.order ? <Button asChild className="mt-3 w-full sm:w-auto">
        <Link data-testid="pay-link"
          href={`/checkout/${client}?order=${v.order}`}>
          {t("pay.link")}</Link></Button> : null}</>}
    <p className="app-t-small mt-3" data-testid="build">
      {v.gate.ok ? t("build.ready") : t(`build.${v.gate.code === "unpaid"
        ? "unpaid" : "waiting"}` as never)}</p>
  </Card>;
}

/** The rounds of change: how many are used, the ones asked for, and
 * the one form to ask (through the change guard). Two rounds are
 * included; correcting a fact is always free (LEDGER 4rl). */
export async function JobChanges({ v, job }: P) {
  const t = await getTranslations("me.job");
  const a = await getTranslations("app.job");
  const total = MARKETING_REVISION_ROUNDS;
  const used = v.rounds.length;
  const left = Math.max(0, total - used);
  return <Card data-testid="changes">
    <CardHeader level={2} title={t("changes.title")}
      hint={a("changesLead")} />
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <ol aria-hidden className="m-0 flex list-none gap-1.5 p-0">
        {Array.from({ length: total }, (_, i) => <li key={i} className={
          "h-2 w-10 rounded-full " + (i < used ? "bg-app-ink"
            : "bg-app-line-strong")} />)}</ol>
      <p className="app-t-label m-0" data-testid="rounds-left">
        {a("roundsLeft", { left, total })}</p>
    </div>
    <p className="app-t-small mt-2" data-testid="rounds-included">
      {a("roundsIncluded")}</p>
    {v.rounds.length === 0 ? <p className="app-t-small mt-3 font-medium
      text-app-ink">{a("roundsNone")}</p>
      : <ul className="m-0 mt-3 grid list-none gap-2.5 p-0">
        {v.rounds.map((x) => <li key={x.round} data-testid="round"
          className="rounded-app-control bg-app-sunken p-3.5">
          <div className="flex items-center justify-between gap-3">
            <span className="app-t-label">
              {a("round", { n: x.round, total })}</span>
            <Badge tone={x.done ? "ok" : "mark"}>{x.done
              ? t("changes.done") : t("changes.open")}</Badge></div>
          <p className="app-t-body mt-1" dir="auto">{x.request}</p>
        </li>)}</ul>}
    {left === 0 ? <p className="app-t-label mt-4" data-testid="rounds-used">
      {a("roundsUsedUp")}</p> : <form action={askChange}
      className="mt-4 grid gap-3">
      <Hidden job={job} />
      <Field id="change-request" label={t("changes.ask")}>
        <Textarea name="request" required /></Field>
      <Submit className="w-full sm:w-auto sm:justify-self-start">
        {t("changes.send")}</Submit>
    </form>}
  </Card>;
}

/** The final approval and the live check. */
export async function JobApproval({ v, job }: P) {
  const t = await getTranslations("me.job");
  const a = await getTranslations("app.job");
  return <Card data-testid="approval">
    <CardHeader level={2} title={t("approve.title")}
      {...(v.approval ? {} : { hint: a("approveLead") })} />
    {v.approval ? <p data-testid="approved" className={
      "app-t-body flex items-center gap-2 font-medium"}>
      <CheckCircle2 size={18} aria-hidden className="text-app-ok" />
      {t("approve.done", { v: v.approval.version })}</p>
      : <form action={approveFinal}><Hidden job={job} />
        <Submit className="w-full sm:w-auto">{t("approve.button")}</Submit>
      </form>}
    <p className="app-t-small mt-3" data-testid="live">
      {v.live ? t(v.live.passed ? "live.passed" : "live.failed",
        { domain: v.live.domain }) : t("live.none")}</p>
  </Card>;
}
