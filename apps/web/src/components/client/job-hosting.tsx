// Where the site lives: what was recorded, the steps to buy a domain,
// how to connect it, and the form to record it.
import { getLocale, getTranslations } from "next-intl/server";
import { ExternalLink } from "lucide-react";
import type { JobView } from "../../server/data/mine-job";
import { Badge, Card, CardHeader, Field, Input, Status } from "../app";
import { Select } from "./select";
import { Submit } from "./submit";
import { AssistedPaths } from "./assisted-paths";
import type { Typed } from "../../server/job-typed";
import { checkConnected, connectCloudflare, saveHosting } from
  "../../app/client/job/[job]/actions";

const HOSTS = ["cloudflare", "uae-registrar", "godaddy", "other",
  "none-yet"] as const;
const Hidden = ({ job }: { job: string }) =>
  <input type="hidden" name="job" value={job} />;
const list = "app-t-body m-0 mt-2 grid gap-1.5 ps-5";

/** `launched`: the launch screens below take the access and give the
 * domain steps, so the older connect block is not shown beside them. */
export async function JobHosting({ v, job, launched, typed }: {
  v: JobView; job: string; launched?: boolean;
  typed?: Typed | undefined }) {
  const t = await getTranslations("me.job");
  const a = await getTranslations("app.job");
  const lang = (await getLocale()) === "ar" ? "ar" : "en";
  const next = v.next?.kind === "connect" ? v.next : null;
  const was = v.hosting;
  const hosts: string[] = !was || HOSTS.some((h) => h === was.host)
    ? [...HOSTS] : [...HOSTS, was.host];
  return <Card data-testid="hosting">
    <CardHeader level={2} title={t("hosting.title")}
      hint={a("hostingLead")} action={<Badge tone="info">
        {a("hostingTag")}</Badge>} />
    {v.delivery ? <p data-testid="guide-in-zip" className={
      "app-t-small mb-3"}>{a("guideInZip", { name: v.delivery.name })}</p>
      : null}
    {v.hosting ? <p data-testid="hosting-done" className="app-t-body mb-3
      flex items-center gap-2"><Status tone="ok">{t("hosting.done",
        { host: t(`host.${v.hosting.host}` as never) })}</Status></p>
      : null}
    {v.hosting?.host === "none-yet" ? <ol data-testid="buy-steps"
      className={`${list} list-decimal`}>
      {v.steps.map((s) => <li key={s.id}>{lang === "ar" ? s.ar : s.en}
        {s.id === "zip" && v.delivery ? ` (${v.delivery.name})` : ""}</li>)}
    </ol> : null}
    {next && !launched
      ? <Connect user={typed?.user} v={v} job={job} next={next}
        lang={lang} /> : null}
    <form action={saveHosting} className="mt-4 grid gap-4"
      key={JSON.stringify(typed ?? {})}>
      <Hidden job={job} />
      <Field id="host" label={t("hosting.host")}>
        <Select name="host"
          defaultValue={typed?.host ?? was?.host ?? HOSTS[0]}>
          {hosts.map((h) => <option key={h} value={h}>
            {t(`host.${h}` as never)}</option>)}</Select></Field>
      <Field id="registrar" label={t("hosting.registrar")}>
        <Input name="registrar"
          defaultValue={typed?.registrar ?? was?.registrar ?? ""} /></Field>
      <Field id="domain" label={t("hosting.domain")}>
        <Input name="domain" dir="ltr"
          defaultValue={typed?.domain ?? was?.domain ?? ""} /></Field>
      <Submit className="w-full sm:w-auto sm:justify-self-start">
        {t("hosting.save")}</Submit>
    </form>
  </Card>;
}

async function Connect({ v, job, next, lang, user }: { v: JobView;
  job: string; user?: string | undefined;
  next: Extract<NonNullable<JobView["next"]>, { kind: "connect" }>;
  lang: "en" | "ar" }) {
  const t = await getTranslations("me.job");
  const route = next.route;
  return <div data-testid="connect" className={
    "mt-4 rounded-app-control bg-app-sunken p-4"}>
    <h3 className="app-t-h3">{t("connect.title",
      { provider: next.provider })}</h3>
    {next.guide.ready && next.guide.holding
      ? <p data-testid="guide-holding" lang="ar" dir="rtl"
        className="app-t-small mt-2">{next.guide.holding}</p> : null}
    {next.guide.ready ? <ol data-testid="guide" dir="auto"
      className={`${list} list-decimal`}>{next.guide.steps.map((x) =>
        <li key={x.n}>{x.text}<span data-testid="picture-slot"
          data-screen={x.screen} className="app-t-caption block">
          {t("connect.picture")}</span></li>)}</ol>
      : <p data-testid="guide" className="app-t-small mt-2">
        {t("connect.guideNeeded", { provider: next.provider })}</p>}
    {route?.url ? <a href={route.url} dir="ltr" data-testid="grant-link"
      target="_blank" rel="noopener noreferrer" className={
        "app-focus app-t-label mt-2 flex min-h-11 items-center gap-1.5 "
        + "underline underline-offset-4"}>
      {t("connect.link")}<ExternalLink size={14} aria-hidden /></a> : null}
    <ol dir="auto" className={`${list} list-decimal`}>
      {(route?.steps ?? []).map((x) => <li key={x}>{x}</li>)}</ol>
    {route?.agentActs && route.method === "scoped-token"
      && v.grant?.state !== "ended" ? <form action={connectCloudflare}
        data-testid="token-form" className="mt-4 grid gap-4">
      <Hidden job={job} />
      <Field id="token" label={t("token.label")} hint={t("token.hint")}>
        <Input name="token" type="password" dir="ltr" required
          autoComplete="off" /></Field>
      <Field id="hours" label={t("token.hours")}>
        <Select name="hours"><option value="24">{t("token.h24")}</option>
          <option value="open">{t("token.open")}</option></Select></Field>
      <Submit className="w-full sm:w-auto sm:justify-self-start">
        {t("token.send")}</Submit></form> : null}
    {v.grant?.state === "ended" ? <p data-testid="token-delete"
      className="app-t-small mt-3">{t("token.deleted")}
      {" "}{v.grant.advice}</p> : null}
    <AssistedPaths v={v} job={job} user={user} />
    <form action={checkConnected} className="mt-4">
      <Hidden job={job} />
      <input type="hidden" name="lang" value={lang} />
      <Submit variant="secondary" className="w-full sm:w-auto">
        {t("connect.done")}</Submit></form>
  </div>;
}
