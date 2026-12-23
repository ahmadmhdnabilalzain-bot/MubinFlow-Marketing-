import { getLocale, getTranslations } from "next-intl/server";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Refusal } from "../../../../components/refusal";
import { Button } from "../../../../components/app";
import { jobOf } from "../../../../server/data/mine-job";
import { motionCard } from "../../../../server/data/mine-motion";
import { requireClientPerson } from "../../../../server/seat";
import { paymentsOn } from "../../../../server/flags";
import { typedOf } from "../../../../server/job-typed";
import { JobProgress } from "../../../../components/client/job-progress";
import { JobQuality } from "../../../../components/client/job-quality";
import { JobStaging } from "../../../../components/client/job-staging";
import { JobHosting } from "../../../../components/client/job-hosting";
import { JobApproval, JobChanges, JobMotion, JobPay } from
  "../../../../components/client/job-cards";
import { HostAccess } from "../../../../components/client/host-access";
import { HostBackup } from "../../../../components/client/host-backup";
import { backupCard, launchCopy, launchPaused, launchWaits }
  from
  "../../../../server/data/mine-backup";
import { DomainSteps } from
  "../../../../components/client/domain-steps";
import { launchOf, launchOn } from
  "../../../../server/data/mine-launch";
import { JobScene } from "../../../../components/client/job-scene";
import { sceneCard } from "../../../../server/data/mine-scene";
import { pageTitle } from "../../../../lib/page-title";

export const generateMetadata = pageTitle("clientJob");

/** A website job: payment of its own order (where payments are on),
 * then hosting, changes and the final approval (LEDGER 4lo). With
 * payments off no pay card and no new order shows (LEDGER 4qq). */
export default async function JobPage({ params, searchParams }: {
  params: Promise<{ job: string }>;
  searchParams: Promise<Record<string, string | undefined>> }) {
  const { job } = await params;
  const q = await searchParams;
  const seat = await requireClientPerson();
  const t = await getTranslations("me.job");
  const a = await getTranslations("app.job");
  const lang = (await getLocale()) === "ar" ? "ar" : "en";
  const r = await jobOf(seat, seat.client, job, undefined, lang);
  if (!r.ok) return <Refusal code={r.code} message={r.message} />;
  const v = r.value;
  const pay = paymentsOn();
  const ts = await getTranslations("me.jobProgress.staging");
  const labels = { ...Object.fromEntries(["title", "lead", "open",
    "phone", "desktop", "english", "arabic", "frame", "note"].map((k) =>
    [k, ts(k as never)])), trouble: a("previewTrouble") } as
    Parameters<typeof JobStaging>[0]["labels"];
  const title = v.job.kind === "website" && a.has("kind.website")
    ? a("kind.website") : v.job.title;
  // words of a refused act, given back to the forms
  const typed = q.e || q.la ? await typedOf(seat.signer.userId, job) : {};
  const p = { v, job, client: seat.client };
  const motion = await motionCard(seat, seat.client, job);
  const scene = await sceneCard(seat, seat.client, job);
  const backup = await backupCard(seat, seat.client, job);
  // closed for no reply: nothing of it goes live, so nothing is asked
  const shut = v.ended === "closed";
  const canLaunch = !shut && launchOn() && v.hosting !== null
    && v.hosting !== undefined && v.hosting.host !== "none-yet"
    && Boolean(v.hosting.domain);
  const launch = canLaunch ? await launchOf(seat, seat.client, job) : null;
  const waits = canLaunch
    ? await launchWaits(seat, seat.client, job) : null;
  const copy = canLaunch ? await launchCopy(seat, seat.client, job) : null;
  const paused = canLaunch
    && await launchPaused(seat, seat.client, job);
  const onCloudflare = canLaunch && v.hosting?.host === "cloudflare"
    && (!launch?.ok || (launch.value.hostType ?? "cloudflare")
      === "cloudflare");
  return <div className="app-rise grid gap-5">
    <Button asChild variant="quiet" size="sm" className="-ms-3 w-fit">
      <Link href="/client/orders"><ArrowLeft size={16} aria-hidden
        className="app-dir" />{a("back")}</Link></Button>
    {q.e ? <Refusal code={q.e} message={q.m ?? ""} /> : null}
    {q.r === "ok" ? <p role="status" className={
      "app-t-label rounded-app-control bg-app-ok-wash px-4 py-3 "
      + "text-app-ok"}>{t("saved")}</p> : null}
    <h1 className="app-t-h1 break-words" dir="auto">{title}</h1>
    <JobProgress rows={v.stage.rows} progress={v.stage.progress}
      paid={v.paid} paymentsOn={pay} ended={v.ended}
      noOrder={!v.order || v.payable === false}
      payHref={pay && !v.paid && v.order && v.payable !== false
        ? `/checkout/${seat.client}?order=${v.order}` : undefined} />
    {v.staging ? <JobStaging staging={v.staging} labels={labels} />
      : null}
    {motion.ok ? <JobMotion job={job} card={motion.value} /> : null}
    <JobQuality checks={v.quality} />
    {pay ? <JobPay {...p} /> : null}
    <JobChanges {...p} typed={typed} />
    {scene.ok ? <JobScene job={job} card={scene.value} lang={lang}
      typed={typed} /> : null}
    {backup.ok && backup.value ? <HostBackup card={backup.value} job={job}
      outcome={q.hb} /> : null}
    <JobApproval {...p} />
    {shut ? null : <JobHosting v={v} job={job} launched={onCloudflare}
      typed={typed} />}
    {launch?.ok ? <><HostAccess job={job} access={launch.value.access}
      owner={seat.signer.role === "client-owner"} outcome={q.la}
      rights={q.rights} typed={typed} picked={q.on} waits={waits}
      copy={copy} paused={paused} kept={
        launch.value.hostType} named={v.hosting?.host ?? ""}
      liveAt={!onCloudflare && launch.value.domain?.state === "live"
        ? launch.value.domain.host : undefined} />
    {onCloudflare ? <DomainSteps view={launch.value}
      approved={v.approval !== null}
      registrar={v.hosting?.registrar ?? ""} /> : null}</> : null}
  </div>;
}
