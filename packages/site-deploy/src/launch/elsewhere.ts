// Live on a client's own host that is not Cloudflare (cPanel, Netlify,
// Vercel): the approved, staged build goes up through `goLive` with a
// restore point, is read back on the client's domain, and the old site
// comes back when the read-back fails. The delivered copy's forms post
// to our receiver, and one small file names the release, so the read
// proves that the domain serves what was just sent.
import { ok, type Answer, type Refusal } from "../answer";
import type { Backup, SiteFile } from "../adapter";
import { backUp, type BackupRecord } from "../backup";
import type { DeployOptions, HostRef } from "../credential";
import { goLive, type PreLaunch } from "../golive";
import { atRisk, hostKey, type BackupConfirm } from "../host-backup";
import { type Http, text } from "../http";
import { fingerprintOf } from "../release";
import { builtFor, pagesOf } from "./checks";
import { sameDomain } from "./domain";
import { evidenceOf, needsOf } from "./evidence";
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
  /** The delivered copy, its forms registered with our receiver. */
  receive(files: SiteFile[]): Promise<{ ok: true; files: SiteFile[] }
    | { ok: false; message: string }>;
  sleep?: (ms: number) => Promise<void> };

export type Held = Refusal & { files?: string[]; hostKey?: string };

function free(i: ElsewhereInput, fingerprint: string): Refusal | null {
  if (i.approved?.fingerprint !== fingerprint) return stop(
    "release-missing", "the client has not approved this exact site and "
    + "its contact form settings: ask them to approve it again", "client");
  if (i.state.staging?.fingerprint
    !== fingerprintOf(i.site.files, i.site.config)) return stop(
    "staging-not-proved", "this build has not passed staging");
  const f = i.state.failed;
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
    const got = await get(path);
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

async function send(i: ElsewhereInput, files: SiteFile[],
  fingerprint: string): Promise<Answer<{ deployId: string }> | Held> {
  const kept = await backUp(i.options, i.host, { put: async () => {} },
    { now: i.tools.now });
  if (!kept.ok) return kept;
  const { backup, record } = kept as unknown as
    { backup: Backup; record: BackupRecord };
  // a confirmation given before our last publish was for older files
  const since = i.state.live?.at;
  const answer = await goLive(i.options, { host: i.host, files, backup,
    record, config: i.site.config, inbox: i.inbox ?? null,
    release: { classId: "publish-page-or-site-change", by: "client-owner",
      at: i.approved!.at,
      planHash: fingerprintOf(files, i.site.config, i.inbox) },
    preLaunch: evidenceOf(i.site.files, i.state.staging!, i.gates,
      i.site.config !== null) as PreLaunch,
    stagingProved: true, now: i.tools.now(),
    hostBackups: i.confirms.filter((c) => !since || c.at > since),
    // the receiver's addresses are whole, so no server of the host's own
    formServer: `https://${i.domain}`,
    smoke: { base: `https://${i.domain}`, pages: ["/"], marker: "<html" },
    readBack: () => readBack(i, files, fingerprint) });
  if (answer.ok || answer.code !== "host-backup-needed") return answer;
  return { ...answer, files: atRisk(backup, files),
    hostKey: hostKey(i.host) };
}

export async function goLiveElsewhere(i: ElsewhereInput):
  Promise<Answer<{ url: string; already: boolean }> | Held> {
  const fingerprint = fingerprintOf(i.site.files, i.site.config, i.inbox);
  const url = `https://${i.domain}`;
  if (i.state.live?.fingerprint === fingerprint) {
    if (i.state.live.stamp !== i.stamp) {
      i.state.live = { ...i.state.live, stamp: i.stamp };
      i.save(i.state);
    }
    return ok({ url: i.state.live.url, already: true });
  }
  const no = free(i, fingerprint);
  if (no) return no;
  const copy = await i.receive(i.site.files);
  if (!copy.ok) return stop("not-connected", copy.message, "triage");
  const files = [...copy.files, { path: MARKER,
    bytes: new TextEncoder().encode(fingerprint) }];
  const sent = await send(i, files, fingerprint);
  if (!sent.ok) {
    if (sent.code === "rolled-back") {
      const was = i.state.failed?.fingerprint === fingerprint
        ? i.state.failed.n : 0;
      i.state.failed = { fingerprint, n: was + 1, at: i.tools.now() };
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
