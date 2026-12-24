// The client gives the one key the launch needs: a short guide, two
// fields, and afterwards only that access is held, since when, and how
// to replace or remove it.
import { getLocale } from "next-intl/server";
import { ExternalLink } from "lucide-react";
import { Card, CardHeader, Field, Input, Status } from "../app";
import { launchWords } from "./launch-words";
import { Submit } from "./submit";
import {
  HOST_NAMES, HostOutcome, hostSay, OtherHostAccess, type OtherHost,
} from "./host-other";
import { isLocale } from "../../i18n/config";
import { outcomeToShow } from "../../lib/access-outcome";
import { dateTime } from "../../lib/format";
import type { LaunchView } from "../../server/data/mine-launch";
import type { Typed } from "../../server/job-typed";
import { giveHostAccess, removeHostAccess } from
  "../../app/client/job/[job]/access-actions";

const RIGHTS: Record<string, string> = { pages: "Cloudflare Pages",
  d1: "D1", kv: "Workers KV Storage", workers: "Workers Scripts" };
const STEPS = ["signIn", "accountId", "tokens", "permissions",
  "resources", "copy"] as const;
const DONE = ["saved", "removed"];
const summary = "app-focus app-t-label flex min-h-11 cursor-pointer "
  + "items-center underline underline-offset-4";

/** What the last act came to, in the client's words. */
async function Outcome({ code, rights }: { code: string;
  rights: string }) {
  const { say, has } = await launchWords("access");
  const ok = DONE.includes(code);
  const key = `outcome.${code}`;
  const names = rights.split(",").flatMap((r) =>
    Object.hasOwn(RIGHTS, r) ? [RIGHTS[r] as string] : []);
  return <p role={ok ? "status" : "alert"} data-testid="access-outcome"
    data-code={code} className={"app-t-body mb-4 rounded-app-control px-4 "
      + `py-3 ${ok ? "bg-app-ok-wash text-app-ok"
        : "bg-app-bad-wash text-app-bad"}`}>
    {has(key)
      ? say(key, { rights: `\u2068${names.join(", ")}\u2069` })
      : say("outcome.other")}</p>;
}

async function Guide() {
  const { say, has } = await launchWords("access");
  return <><h3 className="app-t-label">{say("guideTitle")}</h3>
    <ol data-testid="access-guide" className={
      "app-t-body m-0 mt-2 grid list-decimal gap-2 ps-5"}>
      {STEPS.map((s) => <li key={s}>{say(`guide.${s}`)}
        {s === "permissions" ? <ul className="m-0 mt-1 list-disc ps-5">
          {Object.values(RIGHTS).map((r) => <li key={r}>
            <bdi dir="ltr">Account · {r} · Edit</bdi></li>)}</ul> : null}
      </li>)}</ol>
    <a href="https://dash.cloudflare.com" target="_blank" dir="ltr"
      rel="noopener noreferrer" className={"app-focus app-t-label mt-1 "
        + "flex min-h-11 w-fit items-center gap-1.5 underline "
        + "underline-offset-4"}>dash.cloudflare.com
      <ExternalLink size={14} aria-hidden /></a>
    <p className="app-t-small">{say("endDate")}</p></>;
}

async function KeyForm({ job, account }: { job: string;
  account?: string | undefined }) {
  const { say, has } = await launchWords("access");
  return <form action={giveHostAccess} data-testid="access-form"
    className="mt-4 grid gap-4">
    <input type="hidden" name="job" value={job} />
    <Field id="accountId" label={say("accountId")} hint={say("accountIdHint")}>
      <Input name="accountId" dir="ltr" required autoComplete="off"
        spellCheck={false} key={account ?? ""}
        defaultValue={account ?? ""} /></Field>
    <Field id="token" label={say("token")} hint={say("tokenHint")}>
      <Input name="token" type="password" dir="ltr" required
        autoComplete="off" /></Field>
    <p className="app-t-small m-0">{say("safe")}</p>
    <Submit className="w-full sm:w-auto sm:justify-self-start">
      {say("send")}</Submit>
  </form>;
}

async function Held({ job, at, account }: { job: string; at: string;
  account?: string | undefined }) {
  const { say, has } = await launchWords("access");
  const raw = await getLocale();
  return <><p data-testid="access-held" className={
    "app-t-body m-0 flex flex-wrap items-center gap-2"}>
    <Status tone="ok">{say("held")}</Status>
    <span>{say("givenOn", { date: dateTime(isLocale(raw) ? raw : "en", at) })}
    </span></p>
  <details data-testid="access-replace" className="mt-3">
    <summary className={summary}>{say("replace")}</summary>
    <Guide /><KeyForm job={job} account={account} /></details>
  <details data-testid="access-remove">
    <summary className={summary}>{say("remove")}</summary>
    <p className="app-t-body mt-1">{say("removeWarn")}</p>
    <form action={removeHostAccess} className="mt-3">
      <input type="hidden" name="job" value={job} />
      <Submit variant="danger" className="w-full sm:w-auto">
        {say("removeConfirm")}</Submit></form></details></>;
}

type Props = { job: string; access: LaunchView["access"];
  owner: boolean; outcome?: string | undefined;
  rights?: string | undefined; typed?: Typed | undefined };

type Choice = keyof typeof HOST_NAMES;

const WAITS: Record<string, string> = { "wrong-domain": "waits-domain",
  "rolled-back": "waits-back", "not-restored": "waits-not-restored",
  "no-earlier-version": "waits-first", "token-rejected": "waits-key",
  "scope-too-narrow": "waits-key", "wrong-folder": "waits-folder",
  "host-too-old": "waits-old", "nothing-changed": "waits-nothing",
  held: "waits-held", "another-release": "waits-another-release",
  "theirs-live": "waits-theirs-live",
  "unmatched-release": "waits-unmatched", restored: "waits-restored",
  "domains-not-assigned": "waits-domains-not-assigned",
  locked: "waits-locked", "too-far-back": "waits-too-far" };

/** Which host the card shows: the one just chosen or refused, else the
 * one whose key we hold, else the one the client named. */
export function choiceOf(picked: string | undefined,
  kept: string | null, named: string): Choice {
  const known = (v: string | null | undefined): v is Choice =>
    !!v && Object.hasOwn(HOST_NAMES, v);
  if (known(picked)) return picked;
  if (known(kept)) return kept;
  return named === "cloudflare" ? "cloudflare" : "cpanel";
}

async function Chooser({ job, on }: { job: string; on: Choice }) {
  const say = await hostSay();
  return <nav data-testid="host-choice" aria-label={say("choose")}
    className="mb-4"><p className="app-t-label m-0" dir="auto">
      {say("choose")}</p>
    <ul className="m-0 mt-2 flex list-none flex-wrap gap-2 p-0" dir="ltr">
      {Object.entries(HOST_NAMES).map(([k, name]) => <li key={k}>
        <a href={`/client/job/${encodeURIComponent(job)}?on=${k}`
          + "#host-access"} aria-current={k === on ? "true" : undefined}
          className={"app-focus app-t-label flex min-h-11 items-center "
            + "rounded-app-control border px-4 " + (k === on
            ? "border-2 font-semibold underline" : "")}>{name}</a></li>)}
    </ul>
    <p className="app-t-small mt-2" dir="auto">{say("notOffered")}</p></nav>;
}

async function Cloudflare({ job, access, held, outcome, rights, typed }:
  Props & { held: boolean }) {
  const { say } = await launchWords("access");
  const raw = await getLocale();
  const shown = outcomeToShow(outcome, access);
  return <>{shown ? <Outcome code={shown} rights={rights ?? ""} /> : null}
    {held && access ? <Held job={job} at={access.at}
      account={typed?.accountId} />
      : <>{access && !access.held ? <p data-testid="access-removed"
        className="app-t-body mb-3">{say("removedOn", { date: dateTime(
          isLocale(raw) ? raw : "en", access.at) })}</p> : null}
        <Guide /><KeyForm job={job} account={typed?.accountId} /></>}</>;
}

export async function HostAccess(p: Props & { named: string;
  picked?: string | undefined; kept: string | null;
  liveAt?: string | undefined;
  /** Why the launch waits, as its code. */
  waits?: string | null | undefined;
  /** Their own new releases no longer go live by themselves. */
  paused?: boolean | undefined;
  /** The copy of their old site, where it is not whole. */
  copy?: "part" | "none" | null | undefined }) {
  const { say } = await launchWords("access");
  const words = await hostSay();
  const on = choiceOf(p.picked, p.access?.held ? p.kept : null, p.named);
  const held = Boolean(p.access?.held) && p.kept === on;
  const cf = on === "cloudflare";
  const shown = outcomeToShow(p.outcome, p.access);
  return <Card data-testid="host-access" id="host-access">
    <div dir="auto"><CardHeader level={2}
      title={cf ? say("title") : words("title")}
      hint={cf ? say("lead") : words("lead")} /></div>
    {p.liveAt ? <p data-testid="site-live" dir="auto" className={
      "app-t-body mb-4"}>{words("live", { host: p.liveAt })}</p> : null}
    {p.paused ? <p className="app-t-body mb-4" data-testid="launch-paused"
      dir="auto">{words("pushes-paused")}</p> : null}
    {p.copy ? <p className="app-t-small mb-4" data-testid="launch-copy"
      dir="auto">{words(`copy-${p.copy}`)}</p> : null}
    {p.waits && p.waits !== "host-backup-needed" ? <p role="status"
      data-testid="launch-waits" dir="auto" className={"app-t-body mb-4 "
        + "rounded-app-control bg-app-bad-wash px-4 py-3 text-app-bad"}>
      {words(Object.hasOwn(WAITS, p.waits) ? WAITS[p.waits]!
        : "waits-other")}</p> : null}
    {!p.owner ? <p className="app-t-body" dir="auto">{p.access?.held
      ? say("held") : words("ownerOnly")}</p> : <>
      <Chooser job={p.job} on={on} />
      {cf ? <Cloudflare {...p} held={held} /> : <>
        {shown ? <HostOutcome code={shown} /> : null}
        <OtherHostAccess job={p.job} host={on as OtherHost} held={held}
          typed={p.typed} /></>}</>}
  </Card>;
}
