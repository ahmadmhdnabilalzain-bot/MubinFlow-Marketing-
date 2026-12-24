// Live: the approved, staged build goes to the client's own account by
// `goLive`, is read on its address, and is put back if a read fails. A
// repeat of a build that is live does nothing.
import { clientSite, type OwnSite } from "../own-site";
import type { Answer, Refusal } from "../answer";
import { ok } from "../answer";
import type { Backup } from "../adapter";
import { backUp, type BackupRecord } from "../backup";
import { withAccount, type DeployOptions, type HostRef }
  from "../credential";
import { goLive, type PreLaunch } from "../golive";
import type { BackupConfirm } from "../host-backup";
import { fingerprintOf, inboxPrint } from "../release";
import { account, bindForm, ensureDomain, ensureProject, restoreWorker,
  workerUrl, workerVersion } from "./account";
import { builtFor, formChecks, formOf, pageChecks } from "./checks";
import { domainSteps, sameDomain } from "./domain";
import { namesOf, senderOf, SENDING } from "./names";
import { forPages } from "./pages-worker";
import { evidenceOf, needsOf } from "./evidence";
import { settlePages } from "./settle-pages";
import { theirsLive } from "./over";
import { NOT_OURS, stillServes } from "./still";
import { putForm, stop, type LaunchState, type Site, type Tools }
  from "./state";

export type LiveInput = { site: Site; tools: Tools; stamp: string;
  options: DeployOptions;
  host: Pick<HostRef, "client" | "ref"> & { accountId: string };
  domain: string; registrar: string; inbox?: string | undefined;
  /** Given only for our own site. */
  own?: OwnSite | undefined;
  mailSending: boolean;
  /** The client's approval of the build and form settings. */
  approved?: { fingerprint: string; at: string;
    /** The hash of the inbox named then; null: none was. */
    inbox?: string | null | undefined } | undefined;
  /** How the build passed the flow's own gates. */
  gates: string;
  state: LaunchState; save(s: LaunchState): void;
  /** What people have confirmed of this host's own backup. */
  confirms?: BackupConfirm[] | undefined };
export type Live = Answer<{ url: string; already: boolean }>;
export type Stopped = Refusal & { steps?: string[] };

/** After this many failed launches of one build it waits for a person. */
const MOST = 3;

type Made = { files: ReturnType<typeof forPages>; fingerprint: string;
  host: string; names: ReturnType<typeof namesOf> };

/** Why the approval on record does not cover what would go up now. */
function unapproved(i: LiveInput): string {
  const was = i.approved?.inbox ?? null;
  if (i.approved && i.site.config && was !== inboxPrint(i.inbox)) {
    return "the contact form's inbox " + (was ? "changed since you "
      + "approved" : "was not known when you approved")
      + ": please approve it again";
  }
  return "the client has not approved this exact site and its contact "
    + "form settings: ask them to approve it again";
}

/** Everything that can be refused without a call. */
function free(i: LiveInput, fingerprint: string, host: string | undefined):
  Refusal | null {
  // asked first: a change after approval is the client's to approve
  if (i.approved?.fingerprint !== fingerprint) return stop(
    "release-missing", unapproved(i), "client");
  if (i.state.staging?.fingerprint
    !== fingerprintOf(i.site.files, i.site.config)) return stop(
    "staging-not-proved", "this build has not passed staging");
  const f = i.state.failed;
  if (f && f.fingerprint === fingerprint && f.n >= MOST) return stop(
    "held", `this build failed to launch ${f.n} times: it waits for one of `
    + "our team", "triage");
  const needs = needsOf(i.site.files);
  if (needs.length) return stop("not-connected",
    `the site still lacks: ${needs.join("; ")}`, "client");
  if (!host || !sameDomain(host, i.domain)) return stop("wrong-domain",
    `the build was made for ${host ?? "no address"}, not ${i.domain}: `
    + "it is built again with the client's address", "triage");
  if (!i.site.config) return null;
  if (!i.inbox) return stop("not-connected",
    "the form's inbox is not set (SITE_FORM_INBOX)", "client");
  return i.mailSending ? null : stop("sending-off", "sending is off: the "
    + `owner switches it on (${SENDING}=on)`, "triage");
}

const hostRef = (i: LiveInput, project: string): HostRef => ({
  client: i.host.client, ref: i.host.ref, type: "cloudflare",
  facts: { accountId: i.host.accountId, projectName: project } });

/** What the host said of the domain, kept for the client's page. */
function noteDomain(i: LiveInput, host: string, target: string,
  seen: boolean) {
  const at = new Date(i.tools.now()).toISOString();
  const was = i.state.domain;
  i.state.domain = { host, target, checkedAt: at,
    ...(seen ? { seenAt: was?.seenAt ?? at } : {}) };
  i.save(i.state);
}

/** Project, domain and form Worker; nothing a visitor sees changes. */
async function prepare(i: LiveInput, m: Made) {
  const ref = hostRef(i, m.names.project);
  const done = await withAccount(i.options, ref, async (http) => {
    const a = account(http, i.host.accountId);
    const target = await ensureProject(a, m.names.project);
    const seen = await ensureDomain(a, m.names.project, m.host)
      === "active";
    noteDomain(i, m.host, target, seen);
    if (!seen) {
      return { waits: domainSteps(m.host, target, i.registrar) };
    }
    if (!i.site.config) return {};
    if (i.state.prepared?.fingerprint !== m.fingerprint) {
      const mark = i.tools.random();
      const before = i.state.live?.workerVersion
        ?? i.state.prepared?.before
        ?? await workerVersion(a, m.names.script);
      // kept before the upload: a run cut half way still knows it
      i.state.prepared = { fingerprint: "", mark, before };
      i.save(i.state);
      await putForm({ http, accountId: i.host.accountId, names: m.names,
        config: i.site.config, stage: "live", inbox: i.inbox!,
        code: await i.tools.bundle(i.site.config),
        mailFrom: senderOf(i.domain), extra: [
          { type: "secret_text", name: "LAUNCH_TEST", text: mark },
          { type: "plain_text", name: "MAIL_SENDING", text: "on" }] });
      i.state.prepared = { fingerprint: m.fingerprint, mark, before };
      i.save(i.state);
    }
    await bindForm(a, m.names.project, m.names.script);
    return { formServer: await workerUrl(a, m.names.script) };
  });
  if (!done.ok) await unprepare(i, m);
  return done;
}

/** The form Worker back to what it was before this build. */
async function unprepare(i: LiveInput, m: Made) {
  const before = i.state.prepared?.before;
  if (!before) return;
  const back = await withAccount(i.options, hostRef(i, m.names.project),
    async (http) => {
      await restoreWorker(account(http, i.host.accountId), m.names.script,
        before);
      return {};
    });
  // not restored: what it goes back to is still wanted
  if (!back.ok) return;
  delete i.state.prepared;
  i.save(i.state);
}

async function switchOver(i: LiveInput, m: Made, formServer?: string) {
  const host = hostRef(i, m.names.project);
  const kept = await backUp(i.options, host,
    { put: async () => {} }, { now: i.tools.now });
  if (!kept.ok) return { answer: kept as Refusal };
  const { backup, record } = kept as unknown as
    { backup: Backup; record: BackupRecord };
  // a release of ours whose answer was lost is not what to go back to
  if (i.state.pages && backup.liveMark === i.state.pages.mark) {
    backup.seenRef = backup.liveRef ?? "";
    backup.liveRef = i.state.pages.before;
  }
  // one mark until a release is recorded: after two stops, the release
  // of ours that is up is still known as ours
  backup.mark = i.state.pages?.mark ?? i.tools.random();
  i.state.pages = { mark: backup.mark, before: backup.liveRef ?? "" };
  i.save(i.state);
  const answer = await goLive(i.options, { ...(i.own ? { own: i.own } : {}),
    host, files: m.files, backup,
    record, release: { classId: "publish-page-or-site-change",
      by: "client-owner", at: i.approved!.at,
      planHash: fingerprintOf(m.files, i.site.config, i.inbox) },
    config: i.site.config, inbox: i.inbox ?? null,
    hostBackups: i.confirms ?? [], attempt: m.fingerprint,
    preLaunch: evidenceOf(i.site.files, i.state.staging!, i.gates,
      i.site.config !== null) as PreLaunch,
    stagingProved: true, now: i.tools.now(),
    smoke: { base: `https://${m.host}`, pages: ["/", "/en/", "/ar/"],
      marker: "<html" },
    ...(formServer ? { formServer } : {}),
    ...(i.state.prepared ? { formKey: i.state.prepared.mark } : {}) });
  return { answer, backup };
}

/** Reads the live address; on a fault the old version comes back.
 * `left`: it did not come back. */
async function proveOrRestore(i: LiveInput, m: Made, deployId: string,
  backup: Backup): Promise<{ bad: string[]; left?: boolean }> {
  const read = { base: `https://${m.host}`, files: i.site.files };
  const form = formOf(i.site.config);
  let bad: string[];
  try {
    bad = [...await pageChecks(i.options.http, read),
      ...(form ? await formChecks(i.options.http, read, form,
        i.tools.random(), i.state.prepared?.mark) : [])];
  } catch { bad = [`${read.base} did not answer`]; }
  if (!bad.length) return { bad };
  const back = await withAccount(i.options, hostRef(i, m.names.project),
    async (_http, a) => {
      await a.rollback({ backup, deployed: { id: deployId, created: [],
        url: read.base, target: "live" } });
      return {};
    });
  await unprepare(i, m);
  if (back.ok) {
    delete i.state.pages;
    delete i.state.asked;
  }
  return back.ok ? { bad } : { left: true, bad: [...bad,
    `the old version was not restored: ${back.message}`] };
}

async function record(i: LiveInput, m: Made, deployId: string) {
  let version: string | undefined;
  if (i.site.config) await withAccount(i.options,
    hostRef(i, m.names.project), async (http) => {
      version = await workerVersion(account(http, i.host.accountId),
        m.names.script);
      return {};
    });
  if (i.state.live) i.state.previous = i.state.live;
  i.state.live = { fingerprint: m.fingerprint, stamp: i.stamp, deployId,
    url: `https://${m.host}`, workerVersion: version,
    mark: i.state.prepared?.mark,
    action: formOf(i.site.config)?.action,
    at: new Date(i.tools.now()).toISOString() };
  delete i.state.prepared;
  delete i.state.pages;
  delete i.state.asked;
  delete i.state.rolledBack;
  i.save(i.state);
}

export async function goLiveSite(i: LiveInput): Promise<Live | Stopped> {
  const theirs = clientSite(i.own);
  if (theirs) return theirs;
  const fingerprint = fingerprintOf(i.site.files, i.site.config, i.inbox);
  const settled = await settlePages({ ...i, job: i.site.job });
  if (!settled.ok) return settled;
  if (i.state.live?.fingerprint === fingerprint) {
    const read = await stillServes(i.options,
      hostRef(i, namesOf(i.site.job, "live").project),
      i.state.live.deployId);
    if (!read.ok) return read;
    if (!read.yes) {
      theirsLive(i.state, fingerprint, i.tools.now(), NOT_OURS);
      i.save(i.state);
      return stop("theirs-live", NOT_OURS, "triage");
    }
    // the same files and settings, a later build number: done for it too
    if (i.state.live.stamp !== i.stamp) {
      i.state.live = { ...i.state.live, stamp: i.stamp };
      i.save(i.state);
    }
    return ok({ url: i.state.live.url, already: true });
  }
  const host = builtFor(i.site.files);
  const no = free(i, fingerprint, host);
  if (no) return no;
  const m: Made = { files: forPages(i.site.files), fingerprint,
    host: host!, names: namesOf(i.site.job, "live") };
  const ready = await prepare(i, m);
  if (!ready.ok) return ready;
  const { waits, formServer } = ready as { waits?: string[];
    formServer?: string };
  if (waits) return { ...stop("domain-waiting",
    `the domain ${m.host} does not point at the site yet`, "client"),
  steps: waits };
  // what the next run settles first, if this one stops after the deploy
  i.state.asked = { fingerprint, stamp: i.stamp, url: `https://${m.host}`,
    at: new Date(i.tools.now()).toISOString() };
  i.save(i.state);
  const { answer, backup } = await switchOver(i, m, formServer);
  if (!answer.ok) {
    // unless ours may still be up, there is nothing left to settle
    if (!["not-restored", "no-earlier-version"].includes(answer.code)) {
      delete i.state.asked;
    }
    await unprepare(i, m);
    return answer;
  }
  const { deployId } = answer as unknown as { deployId: string };
  const { bad, left } = await proveOrRestore(i, m, deployId, backup!);
  if (bad.length) {
    const was = i.state.failed?.fingerprint === fingerprint
      ? i.state.failed.n : 0;
    i.state.failed = { fingerprint, n: was + 1, at: i.tools.now() };
    i.save(i.state);
    return stop(left ? "not-restored" : "rolled-back", bad.join("; "),
      "triage");
  }
  await record(i, m, deployId);
  return ok({ url: `https://${m.host}`, already: false });
}
