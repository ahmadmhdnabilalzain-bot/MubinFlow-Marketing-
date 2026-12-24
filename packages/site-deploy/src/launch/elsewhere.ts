// Live on a client's own host that is not Cloudflare: the approved,
// staged build goes up where no visitor sees it, is proved, and is made
// live by one switch (../switch). The delivered copy's forms post to
// our receiver.
import { clientSite, type OwnSite } from "../own-site";
import { ok, refuse, type Answer, type Refusal } from "../answer";
import type { SiteFile } from "../adapter";
import type { KeptBackups } from "../backup";
import { withHost, type DeployOptions, type HostRef }
  from "../credential";
import { formActions, formServerFaults } from "../form-server";
import { preLaunchGate, type PreLaunch } from "../golive";
import { fingerprintOf } from "../release";
import { redirectsOf } from "../switch/block";
import type { Outcome } from "../switch/engine";
import { builtFor } from "./checks";
import { sameDomain } from "./domain";
import { evidenceOf, needsOf } from "./evidence";
import { stop, type LaunchState, type Site, type Tools } from "./state";
import { hold, recordLive, switchOver, theirsLive } from "./over";
import { NOT_OURS, stillServes } from "./still";

/** After this many failed launches of one build it waits for a person. */
export const MOST = 3;

export type ElsewhereInput = { site: Site; tools: Pick<Tools, "now">;
  stamp: string; options: DeployOptions; host: HostRef; domain: string;
  /** Given only for our own site. */
  own?: OwnSite | undefined;
  inbox?: string | undefined;
  approved?: { fingerprint: string; at: string } | undefined;
  gates: string; state: LaunchState; save(s: LaunchState): void;
  /** Where the copy of their site and of what we write is kept. */
  backups: KeptBackups;
  /** The delivered copy, its forms registered with our receiver. */
  receive(files: SiteFile[]): Promise<{ ok: true; files: SiteFile[] }
    | { ok: false; message: string }>;
  sleep?: (ms: number) => Promise<void> };

export type Held = Refusal & { steps?: string[] };

function free(i: ElsewhereInput, fingerprint: string): Refusal | null {
  const held = i.state.failed;
  if (held?.code) return stop(held.code, held.why ?? "", "triage");
  if (i.approved?.fingerprint !== fingerprint) return stop(
    "release-missing", "the client has not approved this exact site and "
    + "its contact form settings: ask them to approve it again", "client");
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
  const host = builtFor(i.site.files);
  if (!host || !sameDomain(host, i.domain)) return stop("wrong-domain",
    `the build was made for ${host ?? "no address"}, not ${i.domain}: `
    + "it is built again with the client's address", "triage");
  if (i.site.config && !i.inbox) return stop("not-connected",
    "the form's inbox is not set", "client");
  const gate = preLaunchGate(evidenceOf(i.site.files, i.state.staging!,
    i.gates, i.site.config !== null) as PreLaunch);
  return gate.ok ? null : gate;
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

/** Their site as it stands, kept for them before the first launch. The
 * way back does not depend on it, so a copy that cannot be taken stops
 * nothing and is noted. */
async function firstCopy(i: ElsewhereInput): Promise<void> {
  if (i.state.copy || i.state.live) return;
  const r = await withHost(i.options, i.host, async (a) => {
    const b = await a.backup();
    await i.backups.put(i.host.client, "first-copy", b);
    return { limits: b.limits };
  });
  i.state.copy = r.ok ? { taken: true, limits: r.limits }
    : { taken: false, limits: [r.message] };
  i.save(i.state);
}

/** What the host showed and what we wrote, as one result. */
export function resultOf(o: Outcome): Held | null {
  if (!("why" in o)) return null;
  if (o.code === "put-back") return refuse("rolled-back", o.why, "triage");
  if (o.code === "theirs-live") return refuse("theirs-live", o.why,
    "triage");
  if (o.code === "unmatched") return refuse("unmatched-release", o.why,
    "triage");
  const { host } = o;
  if (o.code === "stuck") return refuse(host === "no-earlier-version"
    ? "no-earlier-version" : "not-restored", o.why, "triage");
  // the host's own setting, not this build: a person turns it back on
  if (host === "domains-not-assigned" || host === "locked") {
    return refuse(host, o.why, "triage");
  }
  if (host === "moved") return refuse("another-release", o.why, "retry");
  if (host === "token-rejected" || host === "scope-too-narrow") {
    return refuse(host, o.why, "client");
  }
  return refuse("nothing-changed", o.why,
    host === "rate-limited" ? "retry" : "second-route");
}

/** A failure that is the build's or the host's counts against it; a key
 * that lapsed or a busy host does not. */
function count(i: ElsewhereInput, fingerprint: string, r: Held): void {
  if (!["rolled-back", "not-restored", "no-earlier-version",
    "nothing-changed"].includes(r.code) || r.next === "retry") return;
  const was = i.state.failed?.fingerprint === fingerprint
    ? i.state.failed.n : 0;
  i.state.failed = { fingerprint, n: was + 1, at: i.tools.now() };
  i.save(i.state);
}

/** What waits for a person is held with its own reason; the rest is
 * counted against the build. */
function failedAt(i: ElsewhereInput, fingerprint: string, o: Outcome,
  bad: Held): Held {
  const at = i.tools.now();
  if (o.code === "theirs-live") theirsLive(i.state, fingerprint, at, o.why);
  else if (o.code === "unmatched" || (o.code === "stuck" && o.held)) {
    hold(i.state, fingerprint, at, bad.code, o.why);
  } else {
    count(i, fingerprint, bad);
    return bad;
  }
  i.save(i.state);
  return bad;
}

export async function goLiveElsewhere(i: ElsewhereInput):
  Promise<Answer<{ url: string; already: boolean; note?: string }>
    | Held> {
  const theirs = clientSite(i.own);
  if (theirs) return theirs;
  const fingerprint = fingerprintOf(i.site.files, i.site.config, i.inbox);
  const url = `https://${i.domain}`;
  if (i.state.live?.fingerprint === fingerprint) {
    const read = await stillServes(i.options, i.host, i.state.live.deployId);
    if (!read.ok) return read;
    if (!read.yes) {
      theirsLive(i.state, fingerprint, i.tools.now(), NOT_OURS);
      i.save(i.state);
      return refuse("theirs-live", NOT_OURS, "triage");
    }
    if (i.state.live.stamp !== i.stamp) {
      i.state.live = { ...i.state.live, stamp: i.stamp };
      i.save(i.state);
    }
    return ok({ url: i.state.live.url, already: true });
  }
  const no = free(i, fingerprint) ?? await serves(i);
  if (no) return no;
  if (!redirectsOf(i.site.files)) return stop("nothing-changed", "the "
    + "build's redirects cannot be written for this host", "second-route");
  const copy = await i.receive(i.site.files);
  if (!copy.ok) return stop("not-connected", copy.message, "triage");
  // the receiver must answer at the addresses the copy posts to
  const forms = formActions(copy.files);
  const faults = forms.length
    ? await formServerFaults(i.options.http, url, forms) : [];
  if (faults.length) return stop("not-connected", faults.join("; "));
  await firstCopy(i);
  const at = new Date(i.tools.now()).toISOString();
  // what a later run records, if this one stops after the switch
  i.state.asked = { fingerprint, stamp: i.stamp, url, at };
  i.save(i.state);
  const done = await switchOver(i, copy.files, fingerprint);
  const bad = resultOf(done);
  if (bad) return failedAt(i, fingerprint, done, bad);
  recordLive(i.state, i.domain, (done as { name: string }).name, at);
  i.save(i.state);
  const { note } = done as { note?: string };
  return ok({ url, already: false, ...(note ? { note } : {}) });
}
