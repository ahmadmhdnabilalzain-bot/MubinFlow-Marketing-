import { getLocale, getTranslations } from "next-intl/server";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Refusal } from "../../../../components/refusal";
import { Button } from "../../../../components/app";
import { jobOf } from "../../../../server/data/mine-job";
import { motionCard } from "../../../../server/data/mine-motion";
import { scriptCard } from "../../../../server/data/mine-film";
import { JobFilmScript }
  from "../../../../components/client/job-film-script";
import { approveScriptAction, changeScriptAction } from "./actions";
import { requireClientPerson } from "../../../../server/seat";
import { paymentsOn } from "../../../../server/flags";
import { typedOf } from "../../../../server/job-typed";
import { desk, placed } from "../../../../server/chat-desk-host";
import { JobProgress } from "../../../../components/client/job-progress";
import { JobQuality } from "../../../../components/client/job-quality";
import { JobStaging } from "../../../../components/client/job-staging";
import { JobHosting } from "../../../../components/client/job-hosting";
import { JobApproval, JobChanges, JobMotion, JobPay } from
  "../../../../components/client/job-cards";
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
  const script = await scriptCard(seat, seat.client, job);
  const scene = await sceneCard(seat, seat.client, job);
  const sceneTurns = scene.ok
    ? await placed(seat.client, `scene:${job}`, scene.value.turns) : [];
  // read only where the chat shows
  const sceneLive = scene.ok && scene.value.open
    ? await (await desk()).view(seat.client, `scene:${job}`) : undefined;
  // closed for no reply: nothing of it is handed over, nothing is asked
  const shut = v.ended === "closed";
  return <div className="app-rise grid gap-5">
    <Button asChild variant="quiet" size="sm" className="-ms-3 w-fit">
      <Link href="/client/orders"><ArrowLeft size={16} aria-hidden
        className="app-dir" />{a("back")}</Link></Button>
    {q.e ? <Refusal code={q.e} message={q.m ?? ""} /> : null}
    {q.n ? <Refusal code={q.n} message="" /> : null}
    {q.r === "ok" ? <p role="status" className={
      "app-t-label rounded-app-control bg-app-ok-wash px-4 py-3 "
      + "text-app-ok"}>{t("saved")}</p> : null}
    <h1 className="app-t-h1 break-words" dir="auto">{title}</h1>
    <JobProgress rows={v.stage.rows} progress={v.stage.progress}
      paid={v.paid} paymentsOn={pay} ended={v.ended}
      noOrder={!v.order || v.payable === false}
      answers={pay && !v.paid && v.need?.href
        ? { count: v.need.short ?? 1, href: v.need.href } : undefined}
      payHref={pay && !v.paid && v.order && v.payable !== false
        ? `/checkout/${seat.client}?order=${v.order}` : undefined} />
    {v.staging ? <JobStaging staging={v.staging} labels={labels} />
      : null}
    {motion.ok ? <JobMotion job={job} card={motion.value} /> : null}
    {script.ok && script.value ? <JobFilmScript job={job} lang={lang}
      card={script.value} approve={approveScriptAction}
      edit={changeScriptAction} /> : null}
    <JobQuality checks={v.quality} />
    {pay ? <JobPay {...p} /> : null}
    <JobChanges {...p} typed={typed} />
    {scene.ok ? <JobScene job={job} card={{ ...scene.value,
      turns: sceneTurns }} lang={lang}
      live={sceneLive}
      typed={typed} /> : null}
    <JobApproval {...p} />
    {shut ? null : <JobHosting v={v} job={job} typed={typed} />}
  </div>;
}
