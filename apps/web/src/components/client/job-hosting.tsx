// Where the site lives: what was recorded, the steps to buy a domain
// and the form to record it. The zip holds the set-up guide; we never
// host (4qt), so no record of ours is shown.
import { getLocale, getTranslations } from "next-intl/server";
import type { JobView } from "../../server/data/mine-job";
import { Badge, Card, CardHeader, Field, Input, Status } from "../app";
import { Select } from "./select";
import { Submit } from "./submit";
import type { Typed } from "../../server/job-typed";
import { checkConnected, saveHosting } from
  "../../app/client/job/[job]/actions";

const HOSTS = ["cloudflare", "uae-registrar", "godaddy", "other",
  "none-yet"] as const;
const Hidden = ({ job }: { job: string }) =>
  <input type="hidden" name="job" value={job} />;
const list = "app-t-body m-0 mt-2 grid gap-1.5 ps-5";

export async function JobHosting({ v, job, typed }: {
  v: JobView; job: string;
  typed?: Typed | undefined }) {
  const t = await getTranslations("me.job");
  const a = await getTranslations("app.job");
  const lang = (await getLocale()) === "ar" ? "ar" : "en";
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
    {was && was.host !== "none-yet" && was.domain
      ? <Done job={job} lang={lang} /> : null}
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

/** The client has put the site up: their domain is read for it. */
async function Done({ job, lang }: { job: string; lang: "en" | "ar" }) {
  const t = await getTranslations("me.job");
  return <form action={checkConnected} data-testid="site-up"
    className="mt-4">
    <Hidden job={job} />
    <input type="hidden" name="lang" value={lang} />
    <Submit variant="secondary" className="w-full sm:w-auto">
      {t("connect.done")}</Submit></form>;
}
