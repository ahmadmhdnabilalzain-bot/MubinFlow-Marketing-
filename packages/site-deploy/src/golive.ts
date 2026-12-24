// Go-live (steps 8 to 10). Every free check runs first; a refusal
// names what is missing and nothing is written. Then: deploy, smoke
// test, watch, and a rollback the moment a check fails.
import { clientSite, type OwnSite } from "./own-site";
import { type Answer, ok, refuse } from "./answer";
import {
  type Backup, type Deployed, type HostAdapter, HostError, PartialDeploy,
  type SiteFile,
} from "./adapter";
import { type BackupRecord, isFresh } from "./backup";
import { type DeployOptions, type HostRef, withHost } from "./credential";
import { type Http, text } from "./http";
import { type BuildFolder, writeBuild } from "./build-folder";
import { formActions, formServerFaults } from "./form-server";
import { type BackupConfirm, hostBackupGate } from "./host-backup";
import { checkRelease, fingerprintOf, type ReleaseRecord } from "./release";

// "seo-geo" is the owner's SEO and GEO blacklist as gates (4tc): the
// caller runs tools/check-seo-geo.mjs over the built files and passes
// the result with its evidence; a site that fails a gate is not sent.
export const PRE_LAUNCH = ["staging", "speed", "links", "forms",
  "payments-test", "mail", "ssl", "arabic-rtl", "phones",
  "seo-geo"] as const;
export type CheckId = (typeof PRE_LAUNCH)[number];
export type PreLaunch = Partial<Record<CheckId,
  { pass: boolean; evidence: string }>>;

/** The site must work fully at first launch (4dy): all ten checks
 * passed, each with its evidence. */
export function preLaunchGate(r: PreLaunch): Answer {
  const missing = PRE_LAUNCH.filter((c) => !r[c]);
  const failed = PRE_LAUNCH.filter((c) => r[c] && !r[c]?.pass);
  const noProof = PRE_LAUNCH.filter((c) => r[c]?.pass && !r[c]?.evidence);
  if (missing.length || failed.length || noProof.length) {
    return refuse("pre-launch-checks", [
      missing.length ? `not run: ${missing.join(", ")}` : "",
      failed.length ? `failed: ${failed.join(", ")}` : "",
      noProof.length ? `no evidence: ${noProof.join(", ")}` : ""]
      .filter(Boolean).join("; "), "retry");
  }
  return ok({});
}

export type Smoke = { base: string; pages: string[]; marker: string };

/** Home, a changed page, and a form page each answer 200 and the home
 * page holds the marker the plan names. */
export async function smokeTest(http: Http, s: Smoke): Promise<string[]> {
  const bad: string[] = [];
  for (const [i, p] of s.pages.entries()) {
    try {
      const r = await http({ method: "GET", url: s.base + p, headers: {} });
      if (r.status !== 200) bad.push(`${p} answered ${r.status}`);
      else if (i === 0 && !text(r).includes(s.marker)) {
        bad.push(`${p} lacks the expected content`);
      }
    } catch { bad.push(`${p} did not answer`); }
  }
  return bad;
}

export type GoLiveInput = {
  host: HostRef; files: SiteFile[]; backup: Backup;
  /** The form's server settings released with the files; null: none. */
  config: string | null;
  /** The inbox its form mails to, released with them. */
  inbox?: string | null;
  record: BackupRecord; release: ReleaseRecord | undefined;
  preLaunch: PreLaunch; stagingProved: boolean; smoke: Smoke;
  now: number;
  /** Given only for our own site; a client's never goes live. */
  own?: OwnSite;
  /** People's confirmations of the host's own backup, needed when the
   * publish overwrites files the restore point could not copy. */
  hostBackups?: BackupConfirm[];
  /** Told the host's id for the new release as soon as it has one. */
  created?: (id: string) => void;
  /** The publish the confirmations must be for. */
  attempt?: string;
  /** Where the site's server part answers before the switch; needed
   * when the build has a form. */
  formServer?: string;
  /** The launch's secret: with it the server part says why it is not
   * ready. */
  formKey?: string;
  /** Where the live check finds the built files (LEDGER 4lo). */
  build?: BuildFolder;
  /** Reads the new version back on the live address; a fault named
   * here puts the old one back, as a failed smoke test does. */
  readBack?: () => Promise<string[]>;
  watch?: { minutes: number; everyMinutes: number;
    sleep: (ms: number) => Promise<void> };
};
export type Live = {
  url: string; deployId: string; notify: string[];
};

/** The build says what it still lacks (an app address, a form inbox):
 * a site with anything on that list never goes live. */
function missingFrom(files: SiteFile[]): string[] {
  const f = files.find((x) => x.path === "golive-needs.json");
  if (!f) return [];
  try {
    const list: unknown = JSON.parse(new TextDecoder().decode(f.bytes))
      .missing;
    return Array.isArray(list) ? list.map(String)
      : ["golive-needs.json holds no list"];
  } catch { return ["golive-needs.json cannot be read"]; }
}

/** Free checks only; no write. */
export function freeChecks(i: GoLiveInput): Answer {
  const g = preLaunchGate(i.preLaunch);
  if (!g.ok) return g;
  const needs = missingFrom(i.files);
  if (needs.length) return refuse("not-connected",
    `the site still lacks: ${needs.join("; ")}`, "client");
  if (!i.stagingProved) return refuse("staging-not-proved", "staging was "
    + "not read as a visitor and a crawler would", "retry");
  const r = checkRelease(i.release, "publish-page-or-site-change",
    fingerprintOf(i.files, i.config, i.inbox ?? null));
  if (!r.ok) return r;
  if (!isFresh(i.record, i.now)) return refuse("restore-point-stale",
    "retake the live restore point: it must be under an hour old", "retry");
  if (i.record.rehearsal.state === "done" && i.record.rehearsal.ms < 0) {
    return refuse("rehearsal-invalid", "the restore rehearsal is void",
      "retry");
  }
  return hostBackupGate(i);
}

async function watchLive(i: GoLiveInput, http: Http): Promise<string[]> {
  const w = i.watch;
  if (!w) return [];
  for (let t = 0; t < w.minutes; t += w.everyMinutes) {
    await w.sleep(w.everyMinutes * 60_000);
    const bad = await smokeTest(http, i.smoke);
    if (bad.length) return bad;
  }
  return [];
}

/** Puts the site back; a failure of the rollback itself goes to the
 * triage seat with both reasons (4ea: never a dead end). */
async function putBack(
  a: HostAdapter, i: GoLiveInput, d: Deployed, bad: string[],
): Promise<never> {
  try { await a.rollback({ deployed: d, backup: i.backup }); } catch (e) {
    const why = e instanceof Error ? e.message : "fault";
    if (e instanceof HostError && e.code === "no-earlier-version") {
      throw new HostError("no-earlier-version", bad.join("; "));
    }
    throw new HostError("not-restored", `${bad.join("; ")}; the rollback `
      + `itself failed (${why}): the triage seat restores from the backup`,
    e instanceof HostError ? e.files : undefined);
  }
  throw new HostError("rolled-back", bad.join("; "));
}

/** A site with a form is not switched until its own handler answers. */
async function formCheck(http: Http, i: GoLiveInput, forms: string[]):
  Promise<Answer> {
  if (!forms.length) return ok({});
  if (!i.formServer) return refuse("not-connected", "the site has a form "
    + "and no address of its server part was given", "client");
  const bad = await formServerFaults(http, i.formServer, forms,
    i.formKey);
  return bad.length ? refuse("not-connected", bad.join("; "), "retry")
    : ok({});
}

export async function goLive(
  o: DeployOptions, i: GoLiveInput,
): Promise<Answer<Live>> {
  const theirs = clientSite(i.own);
  if (theirs) return theirs;
  const free = freeChecks(i);
  if (!free.ok) return free;
  const forms = formActions(i.files);
  const served = await formCheck(o.http, i, forms);
  if (!served.ok) return served;
  return withHost(o, i.host, async (a) => {
    let d: Deployed;
    try {
      d = await a.deploy(i.files, "live", i.created, i.backup.mark,
        i.backup.seenRef ?? i.backup.liveRef);
    } catch (e) {
      if (!(e instanceof PartialDeploy)) throw e;
      return putBack(a, i, e.deployed,
        [`the deploy stopped part way: ${e.message}`]);
    }
    const bad = [...await smokeTest(o.http, i.smoke),
      // the live address must reach the same handler
      ...await formServerFaults(o.http, i.smoke.base, forms, i.formKey),
      ...await watchLive(i, o.http), ...await i.readBack?.() ?? []];
    if (bad.length) return putBack(a, i, d, bad);
    if (i.build) writeBuild(i.build, i.files);
    return { url: d.url, deployId: d.id,
      notify: ["operations-manager", "account-manager"] };
  });
}
