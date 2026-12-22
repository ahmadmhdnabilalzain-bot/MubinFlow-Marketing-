// Where the client's domain stands and what they do at their provider:
// the recorded values with a button to copy each, the state (waiting,
// seen, live) and what happens next. No time is promised.
import { getLocale } from "next-intl/server";
import { Card, CardHeader, Stepper, type Step } from "../app";
import { CopyButton, type CopyLabels } from "./copy-button";
import { launchWords } from "./launch-words";
import { isLocale } from "../../i18n/config";
import { dateTime } from "../../lib/format";
import type { LaunchView } from "../../server/data/mine-launch";

type Domain = NonNullable<LaunchView["domain"]>;
const ORDER = ["waiting", "seen", "live"] as const;
const list = "app-t-body m-0 mt-4 grid list-decimal gap-3 ps-5";

async function words() {
  const { say } = await launchWords("domain");
  const labels: CopyLabels = { copy: say("copy"), copied: say("copied"),
    failed: say("copyFailed") };
  return { say, labels };
}

/** One value to type at the provider, with its copy button. */
async function Value({ label, value, hint }: { label: string;
  value: string; hint?: string }) {
  const { labels } = await words();
  return <div data-testid="dns-value" className={"flex items-center "
    + "justify-between gap-3 rounded-app-control bg-app-sunken px-3 py-2"}>
    <div className="min-w-0"><p className="app-t-caption m-0">{label}</p>
      <p className="app-t-body m-0 [overflow-wrap:anywhere]">
        <bdi dir="ltr" className="font-mono">{value}</bdi></p>
      {hint ? <p className="app-t-caption m-0">{hint}</p> : null}</div>
    <CopyButton value={value} what={label} labels={labels} /></div>;
}

async function Cname({ d, www }: { d: Domain; www: boolean }) {
  const { say } = await words();
  return <div className="mt-2 grid gap-2">
    <p className="app-t-small m-0">{say("type")}: <bdi dir="ltr">CNAME</bdi>
    </p>
    <Value label={say("name")} value={d.host}
      {...(www ? { hint: say("nameHint") } : {})} />
    <Value label={say("value")} value={d.target} /></div>;
}

/** The steps the launch recorded, in the order they are done. */
async function Steps({ d, registrar }: { d: Domain; registrar: string }) {
  const { say } = await words();
  const www = d.host.startsWith("www.");
  const name = `\u2068${registrar}\u2069`;
  const host = `\u2068${d.host}\u2069`;
  return <><ol data-testid="domain-steps" className={list}>
    {www ? <><li>{say("signIn", { registrar: name })}</li>
      <li>{say("writeDown")}</li>
      <li>{say("record")}<Cname d={d} www /></li>
      <li>{say("forward", { bare: `\u2068${d.host.slice(4)}\u2069` })}
        <div className="mt-2"><Value label={say("forwardTo")}
          value={`https://${d.host}`} /></div></li></>
      : <><li>{say("apexDns", { host })}</li><li>{say("apexCopy")}</li>
        <li>{say("apexRecord")}<Cname d={d} www={false} /></li></>}
  </ol>
  <p className="app-t-small mt-3">{say("mail")}</p>
  <p className="app-t-small mt-1">{say("never")}</p></>;
}

async function Progress({ state }: { state: Domain["state"] }) {
  const { say } = await words();
  const at = ORDER.indexOf(state);
  const steps: Step[] = ORDER.map((s, i) => ({ id: s,
    title: say(`state.${s}`),
    state: i < at || state === "live" ? "done"
      : i === at ? "current" : "upcoming" }));
  return <div data-testid="domain-state" data-state={state}>
    <Stepper steps={steps} doneLabel={say("done")}
      currentLabel={say("current")} /></div>;
}

async function Recorded({ d, registrar }: { d: Domain;
  registrar: string }) {
  const { say } = await words();
  const raw = await getLocale();
  return <><Progress state={d.state} />
    <p data-testid="domain-next" className="app-t-body mt-4">
      {say(`next.${d.state}`)}</p>
    {d.state === "live" ? <a href={`https://${d.host}`} dir="ltr"
      target="_blank" rel="noopener noreferrer" data-testid="live-link"
      className={"app-focus app-t-label flex min-h-11 w-fit items-center "
        + "underline underline-offset-4"}>https://{d.host}</a> : null}
    {d.state === "waiting" ? <Steps d={d} registrar={registrar} />
      : <details data-testid="domain-record" className="mt-2">
        <summary className={"app-focus app-t-label flex min-h-11 "
          + "cursor-pointer items-center underline underline-offset-4"}>
          {say("used")}</summary><Cname d={d} www={false} /></details>}
    {d.state === "live" ? null : <p className="app-t-caption mt-3">
      {say("checked", { time: dateTime(isLocale(raw) ? raw : "en",
        d.checkedAt) })}</p>}</>;
}

export async function DomainSteps({ view, approved, registrar }: {
  view: LaunchView; approved: boolean; registrar: string }) {
  const { say } = await words();
  const { domain, access } = view;
  const early = !approved ? "beforeApproval"
    : !access?.held ? "needAccess" : "preparing";
  return <Card data-testid="domain">
    <CardHeader level={2} title={say("title")} />
    {domain ? <Recorded d={domain} registrar={registrar} />
      : <p data-testid="domain-early" data-early={early}
        className="app-t-body">{say(early)}</p>}
  </Card>;
}
