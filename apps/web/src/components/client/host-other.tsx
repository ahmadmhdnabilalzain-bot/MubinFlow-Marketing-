// Access to a host that is not Cloudflare (cPanel, Netlify, Vercel): a
// short guide, the facts and one key, and afterwards only that access is
// held and how to replace or remove it. Words: the `host-access` group
// of the client store.
import { marketingClientLine } from "@payroll/contract";
import { getLocale } from "next-intl/server";
import { Field, Input, Status } from "../app";
import { Submit } from "./submit";
import type { Typed } from "../../server/job-typed";
import { giveHostAccess, removeHostAccess } from
  "../../app/client/job/[job]/access-actions";

export type OtherHost = "cpanel" | "netlify" | "vercel";
export const HOST_NAMES = { cloudflare: "Cloudflare", cpanel: "cPanel",
  netlify: "Netlify", vercel: "Vercel" } as const;
const FIELDS: Record<OtherHost, string[]> = {
  cpanel: ["host", "cpanelUser", "docroot"], netlify: ["siteId"],
  vercel: ["teamId", "projectName"] };
const summary = "app-focus app-t-label flex min-h-11 cursor-pointer "
  + "items-center underline underline-offset-4";

export async function hostSay() {
  const lang = (await getLocale()) === "ar" ? "ar" : "en";
  return (k: string, v: Record<string, string> = {}) =>
    marketingClientLine(`host-access.${k}`, v)[lang];
}

/** What the last act came to; a code with no words of its own is
 * "nothing was changed". */
export async function HostOutcome({ code }: { code: string }) {
  const say = await hostSay();
  const ok = code === "saved" || code === "removed";
  let words: string;
  try { words = say(code); } catch { words = say("other"); }
  return <p role={ok ? "status" : "alert"} data-testid="access-outcome"
    data-code={code} dir="auto" className={"app-t-body mb-4 "
      + "rounded-app-control px-4 py-3 " + (ok
      ? "bg-app-ok-wash text-app-ok" : "bg-app-bad-wash text-app-bad")}>
    {words}</p>;
}

async function Form({ job, host, typed }: { job: string; host: OtherHost;
  typed?: Typed | undefined }) {
  const say = await hostSay();
  return <><ol data-testid="access-guide" dir="auto" className={
    "app-t-body m-0 grid list-decimal gap-2 ps-5"}>
    {[1, 2, 3].map((n) => <li key={n}>{say(`${host}${n}`)}</li>)}</ol>
  <form action={giveHostAccess} data-testid="access-form"
    className="mt-4 grid gap-4">
    <input type="hidden" name="job" value={job} />
    <input type="hidden" name="hostType" value={host} />
    {FIELDS[host].map((f) => <Field key={f} id={`h_${f}`}
      label={say(f)}>
      <Input name={`h_${f}`} dir="ltr" required autoComplete="off"
        spellCheck={false} defaultValue={typed?.[`h_${f}`]
          ?? (f === "docroot" ? "/public_html" : "")} /></Field>)}
    <Field id="token" label={say("token")}>
      <Input name="token" type="password" dir="ltr" required
        autoComplete="off" /></Field>
    <label className="app-t-body flex min-h-11 items-start gap-3">
      <input type="checkbox" name="owns" required
        className="app-focus mt-1 size-5 shrink-0" />
      <span dir="auto">{say("tick")}</span></label>
    <p className="app-t-small m-0" dir="auto">{say("safe")}</p>
    <Submit className="w-full sm:w-auto sm:justify-self-start">
      {say("send")}</Submit>
  </form></>;
}

/** `held`: this host's key is the one we hold. */
export async function OtherHostAccess({ job, host, held, typed }: {
  job: string; host: OtherHost; held: boolean;
  typed?: Typed | undefined }) {
  const say = await hostSay();
  if (!held) return <Form job={job} host={host} typed={typed} />;
  return <><p data-testid="access-held" dir="auto" className="app-t-body">
    <Status tone="ok">{say("held", { host: HOST_NAMES[host] })}</Status></p>
  <details data-testid="access-replace" className="mt-3">
    <summary className={summary}>{say("replace")}</summary>
    <Form job={job} host={host} typed={typed} /></details>
  <details data-testid="access-remove">
    <summary className={summary}>{say("remove")}</summary>
    <p className="app-t-body mt-1" dir="auto">{say("removeWarn")}</p>
    <form action={removeHostAccess} className="mt-3">
      <input type="hidden" name="job" value={job} />
      <Submit variant="danger" className="w-full sm:w-auto">
        {say("removeConfirm")}</Submit></form></details></>;
}
