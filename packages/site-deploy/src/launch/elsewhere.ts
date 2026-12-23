// Live on a client's own host that is not Cloudflare (cPanel, Netlify,
// Vercel): the approved, staged build goes up through `goLive` with a
// restore point, is read back on the client's domain, and the old site
// comes back when the read-back fails. The delivered copy's forms post
// to our receiver, and one small file names the release, so the read
// proves that the domain serves what was just sent.
import { randomUUID } from "node:crypto";
import { ok, type Answer, type Refusal } from "../answer";
import type { Backup, SiteFile } from "../adapter";
import { backUp, type BackupRecord, type KeptBackups } from "../backup";
import { sentOf } from "../sent";
import { withHost, type DeployOptions, type HostRef }
  from "../credential";
import { goLive, type PreLaunch } from "../golive";
import type { BackupAsk, BackupConfirm } from "../host-backup";
import { type Http, text } from "../http";
import { fingerprintOf } from "../release";
import { builtFor, pagesOf } from "./checks";
import { sameDomain } from "./domain";
import { evidenceOf, needsOf } from "./evidence";
import { following } from "./follow";
import { mergeHtaccess } from "./htaccess";
import { placeOf, restorePending } from "./restore";
import { stop, type LaunchState, type Site, type Tools } from "./state";

export const MARKER = "mf-release.txt";
const HOLD_MS = 6 * 3_600_000;
const TRIES = 6;

export type ElsewhereInput = { site: Site; tools: Pick<Tools, "now">;
  stamp: string; options: DeployOptions; host: HostRef; domain: string;
  inbox?: string | undefined;
  approved?: { fingerprint: string; at: string } | undefined;
  gates: string; state: LaunchState; save(s: LaunchState): void;
  /** What people have confirmed of this host's own backup. */
  confirms: BackupConfirm[];
  /** Where the copy of what is written over is kept. */
  backups: KeptBackups;
  /** The delivered copy, its forms registered with our receiver. */
  receive(files: SiteFile[]): Promise<{ ok: true; files: SiteFile[] }
    | { ok: false; message: string }>;
  sleep?: (ms: number) => Promise<void> };

export type Held = Refusal & Partial<BackupAsk> & { steps?: string[] };

function free(i: ElsewhereInput, fingerprint: string): Refusal | null {
  if (i.approved?.fingerprint !== fingerprint) return stop(
    "release-missing", "the client has not approved this exact site and "
    + "its contact form settings: ask them to approve it again", "client");
  if (i.state.staging?.fingerprint
    !== fingerprintOf(i.site.files, i.site.config)) return stop(
    "staging-not-proved", "this build has not passed staging");
  const f = i.state.failed;
  if (f?.held && f.fingerprint === fingerprint) return stop(
    "no-earlier-version", "the first launch of this build failed with "
    + "nothing to go back to: it is held until the site is built again",
    "triage");
  if (f && f.fingerprint === fingerprint && f.n >= 2
    && i.tools.now() - f.at < HOLD_MS) return stop("rolled-back",
    `this build was put back ${f.n} times: it is held for 6 hours`,
    "triage");
  const needs = needsOf(i.site.files);
  if (needs.length) return stop("not-connected",
    `the site still lacks: ${needs.join("; ")}`, "client");
  const host = builtFor(i.site.files);
  return host && sameDomain(host, i.domain) ? null : stop("wrong-domain",
    `the build was made for ${host ?? "no address"}, not ${i.domain}: `
    + "it is built again with the client's address", "triage");
}

const TITLE = /<title>([^<]*)<\/title>/i;
const titleOf = (s: string) => TITLE.exec(s)?.[1]?.trim();

async function faults(http: Http, base: string, files: SiteFile[],
  fingerprint: string): Promise<string[]> {
  const get = async (path: string) => {
    try {
      return await http({ method: "GET", url: base + path, headers: {} });
    } catch { return undefined; }
  };
  const mark = await get(`/${MARKER}`);
  if (mark?.status !== 200 || text(mark).trim() !== fingerprint) {
    return [`${base} does not serve the new version`];
  }
  const bad: string[] = [];
  for (const path of pagesOf(files)) {
    const file = files.find((f) => `/${f.path}`
      .replace(/(^\/|\/)index\.html$/, "$1") === path);
    const want = titleOf(new TextDecoder().decode(file?.bytes));
    const got = await get(path.split("/").map(encodeURIComponent)
      .join("/"));
    if (got?.status !== 200) bad.push(`${path} did not answer`);
    else if (want && titleOf(text(got)) !== want) {
      bad.push(`${path} is not the page that was sent`);
    }
  }
  return bad;
}

/** A host may take a moment to serve what it was sent. */
async function readBack(i: ElsewhereInput, files: SiteFile[],
  fingerprint: string): Promise<string[]> {
  const sleep = i.sleep
    ?? ((ms: number) => new Promise<void>((r) => setTimeout(r, ms)));
  let bad: string[] = [];
  for (let n = 0; n < TRIES; n++) {
    if (n) await sleep(5000);
    bad = await faults(i.options.http, `https://${i.domain}`, files,
      fingerprint);
    if (!bad.length) break;
  }
  return bad;
}

/** The copy of what will be written over, stored with a hash of all we
 * send. While nothing has been written, one copy serves every try. */
async function keep(i: ElsewhereInput, sending: SiteFile[],
  fingerprint: string) {
  const was = i.state.draft?.fingerprint === fingerprint
    ? i.state.draft.key : undefined;
  const known = was
    ? await i.backups.get(i.host.client, was) : undefined;
  // else one copy to each attempt: none ever takes another's place
  let key = `${fingerprint.slice(0, 12)}-${randomUUID()}`;
  let stored = false;
  const kept = await backUp(i.options, i.host, { put: (client, _at, b) => {
    stored = true;
    return i.backups.put(client, key, b);
  } }, { now: i.tools.now }, sending.map((f) => f.path), known);
  if (!kept.ok) return kept;
  const { backup, record } = kept as unknown as
    { backup: Backup; record: BackupRecord };
  if (!stored && was) key = was;
  const files = mergeHtaccess(sending, backup);
  const whole = { ...backup, sent: sentOf(files), mark: key };
  if (stored || JSON.stringify(backup.sent) !== JSON.stringify(whole.sent)) {
    await i.backups.put(i.host.client, key, whole);
  }
  i.state.draft = { key, fingerprint };
  return ok({ key, files, backup: whole, record });
}

/** Keeps the copy, on the order too, then sends. The record stays
 * pending until the publish has ended well or the old site is back. */
async function send(i: ElsewhereInput, sending: SiteFile[],
  fingerprint: string): Promise<Answer<{ deployId: string }> | Held> {
  const kept = await keep(i, sending, fingerprint);
  if (!kept.ok) return kept;
  const { key, files, backup, record } = kept as unknown as { key: string;
    files: SiteFile[]; backup: Backup; record: BackupRecord };
  const attempt = `${fingerprint}:${i.state.tries ?? 0}`;
  i.state.restore = { key, place: placeOf(i.host),
    pending: true };
  i.save(i.state);
  const http = following(i.options.http, i.domain);
  const answer = await goLive({ ...i.options, http }, { host: i.host, files,
    backup, record, config: i.site.config, inbox: i.inbox ?? null,
    release: { classId: "publish-page-or-site-change", by: "client-owner",
      at: i.approved!.at,
      planHash: fingerprintOf(files, i.site.config, i.inbox) },
    preLaunch: evidenceOf(i.site.files, i.state.staging!, i.gates,
      i.site.config !== null) as PreLaunch,
    stagingProved: true, now: i.tools.now(), attempt,
    hostBackups: i.confirms,
    // on the order at once: a queued build can be cancelled after a stop
    created: (id) => {
      i.state.restore!.deployId = id;
      i.save(i.state);
    },
    // the receiver's addresses are whole, so no server of the host's own
    formServer: `https://${i.domain}`,
    smoke: { base: `https://${i.domain}`, pages: ["/"], marker: "<html" },
    readBack: () => readBack({ ...i, options: { ...i.options, http } },
      files, fingerprint) });
  if (answer.ok) i.state.restore.deployId = answer.deployId;
  settle(i.state, answer.ok ? "" : answer.code);
  i.save(i.state);
  return answer;
}

/** Refusals made before anything is written to the site. */
const BEFORE_WRITE = ["pre-launch-checks", "release-missing",
  "release-wrong", "release-stale", "staging-not-proved",
  "restore-point-stale", "rehearsal-invalid", "host-backup-needed",
  "not-connected"];

/** What the attempt left behind. Anything not known to have written
 * nothing, or to have been put back, stays pending. */
function settle(s: LaunchState, code: string): void {
  if (BEFORE_WRITE.includes(code)) {
    delete s.restore;
    return;
  }
  delete s.draft;
  s.tries = (s.tries ?? 0) + 1;
  if (code === "rolled-back" || code === "no-earlier-version") {
    delete s.restore;
  } else if (!code && s.restore) {
    const { pending: _, ...kept } = s.restore;
    if (s.back) s.backBefore = s.back;
    s.back = kept;
    delete s.restore;
  }
}

const PANEL: Record<string, string> = { cpanel: "cPanel, open "
  + "Domains and point the domain at the folder you gave us",
  netlify: "Netlify, open your site, "
  + "then Domain management", vercel: "Vercel, open your project, then "
  + "Settings, Domains" };

/** Nothing is written to a site or project that is not this domain's. */
async function serves(i: ElsewhereInput): Promise<Held | null> {
  const r = await withHost(i.options, i.host, async (a) => ({
    yes: await a.servesDomain?.(i.domain) ?? true }));
  if (!r.ok) return r;
  if (r.yes) return null;
  const code = i.host.type === "cpanel" ? "wrong-folder" : "wrong-domain";
  return { ...stop(code, `what you gave does not serve ${i.domain}`,
    "client"), steps: [`In ${PANEL[i.host.type] ?? "your host"}.`,
    "At your domain registrar, set the DNS record shown there."] };
}

export async function goLiveElsewhere(i: ElsewhereInput):
  Promise<Answer<{ url: string; already: boolean }> | Held> {
  const fingerprint = fingerprintOf(i.site.files, i.site.config, i.inbox);
  const url = `https://${i.domain}`;
  const undone = await restorePending({ ...i, stamp: i.stamp });
  if (!undone.ok) return undone;
  if (i.state.live?.fingerprint === fingerprint) {
    if (i.state.live.stamp !== i.stamp) {
      i.state.live = { ...i.state.live, stamp: i.stamp };
      i.save(i.state);
    }
    return ok({ url: i.state.live.url, already: true });
  }
  const no = free(i, fingerprint) ?? await serves(i);
  if (no) return no;
  if (i.site.config && !i.inbox) return stop("not-connected",
    "the form's inbox is not set", "client");
  const copy = await i.receive(i.site.files);
  if (!copy.ok) return stop("not-connected", copy.message, "triage");
  const sent = await send(i, [...copy.files, { path: MARKER,
    bytes: new TextEncoder().encode(fingerprint) }], fingerprint);
  if (!sent.ok) {
    if (["rolled-back", "not-restored", "no-earlier-version"]
      .includes(sent.code)) {
      const was = i.state.failed?.fingerprint === fingerprint
        ? i.state.failed.n : 0;
      i.state.failed = { fingerprint, n: was + 1, at: i.tools.now(),
        ...(sent.code === "no-earlier-version" ? { held: true } : {}) };
      i.save(i.state);
    }
    return sent;
  }
  const at = new Date(i.tools.now()).toISOString();
  if (i.state.live) i.state.previous = i.state.live;
  i.state.live = { fingerprint, stamp: i.stamp, url, at,
    deployId: (sent as unknown as { deployId: string }).deployId };
  i.state.domain = { host: i.domain, target: i.domain, checkedAt: at,
    seenAt: at };
  delete i.state.failed;
  delete i.state.rolledBack;
  i.save(i.state);
  return ok({ url, already: false });
}
