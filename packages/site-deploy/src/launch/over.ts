// The two ways a switch is made, behind one door: by a block in a web
// root's own rules (a host of files), or by the host's releases.
import { randomUUID } from "node:crypto";
import { ok, type Answer } from "../answer";
import { HostError, type HostAdapter, type SiteFile } from "../adapter";
import { withHost, type HostRef } from "../credential";
import type { Http } from "../http";
import { redirectsOf, type Canon } from "../switch/block";
import {
  publish, settle, wayBack, type Outcome, type Switching,
} from "../switch/engine";
import {
  publishRelease, settleRelease, takeBack, type Releasing,
} from "../switch/releases";
import { sameDomain } from "./domain";
import type { ElsewhereInput } from "./elsewhere";
import type { LaunchState } from "./state";

/** The host and the folder or site on it, whatever key opens it. */
export const placeOf = (h: HostRef): string => [h.type, ...["host",
  "cpanelUser", "docroot", "folder", "username", "siteId", "teamId",
  "projectName"].map((f) => h.facts[f])].filter(Boolean).join("|");

export type BackInput = Pick<ElsewhereInput, "options" | "host" | "backups"
  | "state" | "save" | "sleep"> & { domain: string };

const timer = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** What is on the order belongs to one place. A new key opens the same
 * one; another folder or site starts a record of its own. */
function placed(i: BackInput): LaunchState {
  const s = i.state, place = placeOf(i.host);
  if (s.place !== place) {
    delete s.switch;
    delete s.release;
    s.place = place;
  }
  return s;
}

const copiesOf = (i: BackInput): Switching["copies"] => ({
  put: (key, files) => i.backups.put(i.host.client, key,
    { files, notes: [], limits: [] }),
  get: async (key) => (await i.backups.get(i.host.client, key))?.files });

function switching(i: BackInput, a: HostAdapter): Switching {
  const s = placed(i);
  s.switch ??= {};
  return { site: a.files!, domain: i.domain, http: i.options.http,
    copies: copiesOf(i), state: s.switch, save: () => i.save(s),
    random: () => randomUUID().replaceAll("-", "") };
}
function releasing(i: BackInput, a: HostAdapter): Releasing {
  const s = placed(i);
  s.release ??= {};
  return { adapter: a, domain: i.domain, http: i.options.http,
    state: s.release, save: () => i.save(s), sleep: i.sleep ?? timer,
    random: () => randomUUID().replaceAll("-", "") };
}

/** What their address already redirects, asked before our block is the
 * first thing in their rules. */
async function canonOf(http: Http, domain: string): Promise<Canon> {
  const to = async (url: string) => {
    try {
      const r = await http({ method: "GET", url, headers: {},
        manual: true });
      const at = r.status >= 300 && r.status < 400 && r.headers["location"];
      return at ? new URL(at, url) : undefined;
    } catch { return undefined; }
  };
  const bare = domain.replace(/^www\./, "");
  const other = domain === bare ? `www.${bare}` : bare;
  const plain = await to(`http://${domain}/`);
  const from = await to(`https://${other}/`);
  return { https: plain?.protocol === "https:"
    && sameDomain(plain.hostname, domain),
  ...(from?.hostname === domain ? { from: other } : {}) };
}

/** Opens the host and runs one of the two, as an outcome always. */
async function onHost(i: BackInput,
  run: (a: HostAdapter) => Promise<Outcome>): Promise<Outcome> {
  const r = await withHost(i.options, i.host, async (a) => ({
    outcome: await run(a) }));
  if (r.ok) return r.outcome;
  const waiting = i.state.switch?.pending ?? i.state.switch?.unproved
    ?? i.state.release?.pending;
  return waiting ? { code: "stuck", why: r.message, host: r.code }
    : { code: "nothing-changed", why: r.message, host: r.code };
}

export const switchOver = (i: ElsewhereInput, files: SiteFile[],
  print: string): Promise<Outcome> => onHost(i, async (a) => {
  const redirects = redirectsOf(i.site.files)!;
  if (a.releases) {
    const r = releasing(i, a);
    if (r.state.pending) await settleRelease(r);
    return publishRelease(r, files, print, redirects);
  }
  if (!a.files) throw new HostError("refused-by-host",
    "this host cannot be switched");
  const s = switching(i, a);
  i.state.canon ??= await canonOf(i.options.http, i.domain);
  i.save(i.state);
  return publish(s, { files, print, redirects, canon: i.state.canon });
});

/** A switch that was stopped part way is brought to a known end. */
export async function settleElsewhere(i: BackInput): Promise<Outcome | null> {
  const s = i.state;
  if (!s.switch?.pending && !s.switch?.unproved && !s.release?.pending) {
    return null;
  }
  if (s.place !== placeOf(i.host)) return { code: "stuck", why: "the "
    + "access now given is for another host or folder than the one "
    + "written to" };
  return onHost(i, async (a) => {
    if (a.releases) return settleRelease(releasing(i, a));
    return await settle(switching(i, a)) ?? { code: "already", name: "" };
  });
}

/** Undone when someone asks. */
export async function rollbackElsewhere(i: BackInput):
  Promise<Answer<{ earlier: boolean }> | ReturnType<typeof stuck>> {
  const s = i.state;
  if (s.place !== undefined && s.place !== placeOf(i.host)) {
    return stuck("the access now given is for another host or folder than "
      + "the one written to: nothing was changed there");
  }
  if (!s.live && !s.switch?.unproved && !s.release?.pending) {
    return { ok: false, code: "nothing-to-roll-back", next: "retry",
      message: "nothing published here can be undone" };
  }
  const out = await onHost(i, async (a) => {
    if (!a.releases) return wayBack(switching(i, a));
    const r = releasing(i, a);
    const ours = r.state.pending ?? r.state.live;
    return ours ? takeBack(r, ours)
      : { code: "nothing-changed", why: "no release of ours is live" };
  });
  if (out.code === "stuck") return stuck(out.why, out.host);
  if (out.code === "nothing-changed" && out.host) {
    return { ok: false, code: out.host, next: "client", message: out.why };
  }
  if (s.live) s.rolledBack = s.live.stamp;
  if (s.previous) s.live = s.previous;
  else delete s.live;
  delete s.previous;
  i.save(s);
  return ok({ earlier: true });
}

const stuck = (why: string, host?: string) => ({ ok: false as const,
  code: host === "no-earlier-version" ? host : "not-restored",
  next: "triage" as const, message: why });
