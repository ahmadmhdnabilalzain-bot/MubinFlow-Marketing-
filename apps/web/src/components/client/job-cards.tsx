// The smaller cards of the client's job page: payment (only where
// payments are on), the changes asked for, and the final approval.
<<<<<<< HEAD
import { owesAnswers } from "../../lib/pay-mend";
import { getLocale, getTranslations } from "next-intl/server";
import { Received } from "../signup/received";
||||||| merged common ancestors
import { getLocale, getTranslations } from "next-intl/server";
=======
import { OrderWaits } from "./order-waits";
import { getTranslations } from "next-intl/server";
>>>>>>> origin/claude/w-fourth-join
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { MARKETING_REVISION_ROUNDS } from "@payroll/contract";
import type { JobView } from "../../server/data/mine-job";
import type { Typed } from "../../server/job-typed";
import { Badge, Card, CardHeader, Status, Textarea, Field, Button }
  from "../app";
import { Submit } from "./submit";
import { WordGuard } from "./word-guard";
import { approveFinal, askChange, chooseMotionAction } from
  "../../app/client/job/[job]/actions";

type P = { v: JobView; job: string; client: string };
const Hidden = ({ job }: { job: string }) =>
  <input type="hidden" name="job" value={job} />;

/** Payment of the job's own order. Only shown where payments are on. */
export async function JobPay({ v, client }: P) {
  // a job that is over asks for nothing and promises no build
  if (v.ended && !v.paid) return null;
  const t = await getTranslations("me.job");
  const p = await getTranslations("payFirst");
<<<<<<< HEAD
  // held in English until its Arabic passes the gate (4wa)
  const held = await getTranslations("signup.checkoutHeld");
  const lang = (await getLocale()) === "ar" ? "ar" : "en";
||||||| merged common ancestors
  const lang = (await getLocale()) === "ar" ? "ar" : "en";
=======
>>>>>>> origin/claude/w-fourth-join
  const need = v.payable === false ? v.need : undefined;
  return <Card data-testid="pay">
    <CardHeader level={2} title={t("pay.title")} action={v.paid
      ? <span data-testid="paid"><Status tone="ok">{t("pay.paid")}
      </Status></span> : undefined} />
    {v.paid ? null : <>
<<<<<<< HEAD
      {need?.why ? <Received why={need.why} />
        : <p className="app-t-body">{!v.order ? t("pay.noOrder")
        : need && owesAnswers(need.code) ? held("listNotComplete")
||||||| merged common ancestors
      <p className="app-t-body">{!v.order ? t("pay.noOrder")
=======
      {need?.words && need.service
        ? <OrderWaits service={need.service} words={need.words} />
        : <p className="app-t-body">{!v.order ? t("pay.noOrder")
>>>>>>> origin/claude/w-fourth-join
        : need && p.has(need.code as never) ? p(need.code as never)
          : t("pay.ask")}</p>}
      {need?.href ? <Button asChild className="mt-3 w-full sm:w-auto">
        <Link data-testid="pay-first" href={need.href}>
          {p("finish")}</Link>
      </Button> : null}
      {v.order && v.payable !== false ? <Button asChild
        className="mt-3 w-full sm:w-auto">
        <Link data-testid="pay-link"
          href={`/checkout/${client}?order=${v.order}`}>
          {t("pay.link")}</Link></Button> : null}</>}
    {v.ended || need?.why ? null
      : <p className="app-t-small mt-3" data-testid="build">
      {v.gate.ok ? t("build.ready") : t(`build.${v.gate.code === "unpaid"
        ? "unpaid" : "waiting"}` as never)}</p>}
  </Card>;
}

/** The rounds of change: how many are used, the ones asked for, and
 * the one form to ask (through the change guard). Two rounds are
 * included; correcting a fact is always free (LEDGER 4rl). */
export async function JobChanges({ v, job, typed }:
  P & { typed?: Typed | undefined }) {
  const t = await getTranslations("me.job");
  const a = await getTranslations("app.job");
  const total = MARKETING_REVISION_ROUNDS;
  const used = v.rounds.length;
  const left = Math.max(0, total - used);
  // a job that is over takes no change: only what was asked is kept
  if (v.ended && used === 0) return null;
  return <Card data-testid="changes">
    <CardHeader level={2} title={t("changes.title")}
      {...(v.ended ? {} : { hint: a("changesLead") })} />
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
    {v.ended ? null : left === 0 ? <p className="app-t-label mt-4"
      data-testid="rounds-used">{a("roundsUsedUp")}</p>
      : <form action={askChange}
      key={typed?.request ?? ""} className="mt-4 grid gap-3">
      <Hidden job={job} />
      <WordGuard kind="chat">
        <Field id="change-request" label={t("changes.ask")}>
          <Textarea name="request" required
            defaultValue={typed?.request ?? ""} /></Field>
      </WordGuard>
      <Submit className="w-full sm:w-auto sm:justify-self-start">
        {t("changes.send")}</Submit>
    </form>}
  </Card>;
}

/** The final approval and the live check. */
export async function JobApproval({ v, job }: P) {
  const t = await getTranslations("me.job");
  const a = await getTranslations("app.job");
  const r = await getTranslations("refusal");
  // what was approved is no longer what stands: the button comes back
  const stale = Boolean(v.approval && v.shown
    && (v.approval.fingerprint !== v.shown
      || (v.voidedAt && v.approval.at <= v.voidedAt)));
  const done = v.approval && !stale;
  // nothing is built yet, or the job is over: nothing to approve. The
  // build is what waits for payment: a built site can always be approved
  if (!v.approval && !v.cannotRead && (v.built === 0 || v.ended)) {
    return null;
  }
  return <Card data-testid="approval">
    <CardHeader level={2} title={t("approve.title")}
      {...(done ? {} : { hint: a(stale ? "approveAgain"
        : "approveLead") })} />
    {done && v.approval ? <p data-testid="approved" className={
      "app-t-body flex items-center gap-2 font-medium"}>
      <CheckCircle2 size={18} aria-hidden className="text-app-ok" />
      {t("approve.done", { v: v.approval.version })}</p>
      : v.cannotRead ? <p className="app-t-body" data-testid="unread">
        {r("unread")}</p>
      : v.ended ? null : <form action={approveFinal}><Hidden job={job} />
        <input type="hidden" name="shown" value={v.shown ?? ""} />
        <Submit className="w-full sm:w-auto">{t("approve.button")}</Submit>
      </form>}
    <p className="app-t-small mt-3" data-testid="live">
      {v.live ? t(v.live.passed ? "live.passed" : "live.failed",
        { domain: v.live.domain }) : t("live.none")}</p>
  </Card>;
}

/** The choice of what the site carries (WL-6, WL-7, 5bb): live 3D,
 * always; film and made 3D only where a maker is joined, else the page
 * says so. */
export async function JobMotion({ job, card }: { job: string;
  card: import("../../server/data/mine-motion").MotionCard }) {
  const a = await getTranslations("app.job");
  if (!card.open && card.chosen === null) return null;
  const label = { "live-3d": a("motionLive3d"), film: a("motionFilm"),
    "made-3d": a("motionMade3d") };
  return <Card data-testid="motion">
    <CardHeader level={2} title={a("motionTitle")}
      {...(card.chosen ? {} : { hint: a("motionLead") })} />
    {card.chosen ? <p data-testid="motion-chosen" className="app-t-body">
      {a("motionChosen", { motion: label[card.chosen] })}</p>
      : !card.canChoose ? <p data-testid="motion-owner-only"
        className="app-t-body">{a("motionOwnerOnly")}</p>
      : <form action={chooseMotionAction} className="grid gap-3">
        <Hidden job={job} />
        <fieldset className="m-0 grid gap-2 border-0 p-0">
          {card.offered.map((m, i) => <label key={m} className={
            "flex items-center gap-2"}>
            <input type="radio" name="motion" value={m} required
              defaultChecked={i === 0} />
            <span className="app-t-body">{label[m]}</span></label>)}
        </fieldset>
        {card.motionOffered ? null : <p data-testid="motion-not-offered"
          className="app-t-small">{a("motionNotOffered")}</p>}
        <Submit className="w-full sm:w-auto">{a("motionSave")}</Submit>
      </form>}
  </Card>;
}
