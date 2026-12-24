// The two ways a switch is made, behind one door: by a block in a web
// root's own rules (a host of files), or by the host's releases.
import { randomUUID } from "node:crypto";
import { ok, type Answer } from "../answer";
import { HostError, type HostAdapter, type SiteFile } from "../adapter";
import { withHost, type HostRef } from "../credential";
import { redirectsOf } from "../switch/block";
import {
  publish, settle, takeOut, type Outcome, type Switching,
} from "../switch/engine";
import {
  publishRelease, settleRelease, takeBack, type Releasing,
} from "../switch/releases";
import { MOST, type ElsewhereInput } from "./elsewhere";
import type { LaunchState, Released } from "./state";

/** The host and the folder or site on it, whatever key opens it. */
export const placeOf = (h: HostRef): string => [h.type, ...["host",
  "cpanelUser", "docroot", "folder", "username", "siteId", "teamId",
  "projectName"].map((f) => h.facts[f])].filter(Boolean).join("|");

export type BackInput = Pick<ElsewhereInput, "options" | "host" | "backups"
  | "state" | "save" | "sleep"> & { domain: string;
    /** The one write that records a way back done: the caller drops the
     * request in it, so that a stop cannot ask for a second one. */
    finish?: (s: LaunchState) => void };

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
    now: Date.now,
    random: () => randomUUID().replaceAll("-", "") };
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
    if (r.state.pending) {
      // theirs on top is never published over in the same run
      const was = await settleRelease(r);
      // nothing goes up over one that is not yet at a known end
      if (was.code === "theirs-live" || r.state.pending) return was;
    }
    return publishRelease(r, files, print, redirects);
  }
  if (!a.files) throw new HostError("refused-by-host",
    "this host cannot be switched");
  return publish(switching(i, a), { files, print, redirects });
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
  const out = await onHost(i, async (a) => {
    if (a.releases) return settleRelease(releasing(i, a));
    return await settle(switching(i, a)) ?? { code: "already", name: "" };
  });
  if (out.code === "live" && s.asked
    && s.asked.fingerprint === printUp(s, out.name)) {
    recordLive(s, i.domain, out.name, new Date().toISOString());
    i.save(s);
  }
  if (out.code === "theirs-live") {
    theirsLive(s, out.print, Date.now(), out.why);
    i.save(s);
  }
  if (out.code === "stuck" && out.held) {
    hold(s, printOf(s), Date.now(), "not-restored", out.why);
    i.save(s);
  }
  // put back since it was held: what is said of it is brought up to date
  if ((out.code === "put-back"
    || (out.code === "nothing-changed" && out.mended))
    && s.failed?.code === "not-restored") {
    hold(s, s.failed.fingerprint, Date.now(), "restored", out.why);
    i.save(s);
  }
  return out;
}

/** It waits for a person, and keeps saying why until one clears it. */
export const hold = (s: LaunchState, fingerprint: string, at: number,
  code: string, why: string) => {
  s.failed = { fingerprint, n: MOST, at, code, why };
};

/** Theirs is the live one, so nothing is recorded as ours being live. */
export const theirsLive = (s: LaunchState, fingerprint: string,
  at: number, why: string) => {
  hold(s, fingerprint, at, "theirs-live", why);
  delete s.live;
  delete s.previous;
};

const printOf = (s: LaunchState) => s.staging?.fingerprint ?? "";

/** The build the release or folder of ours named `name` was made of. */
const printUp = (s: LaunchState, name: string) => s.release?.live?.id === name
  ? s.release.live.print
  : s.switch?.folders?.find((f) => f.name === name)?.print;

/** What was asked for is on record as the live release. */
export function recordLive(s: LaunchState, domain: string, deployId: string,
  at: string): void {
  if (s.live) s.previous = { ...s.live, earlier: s.previous };
  s.live = { ...s.asked!, at, deployId };
  s.domain = { host: domain, target: domain, checkedAt: at, seenAt: at };
  delete s.asked;
  delete s.failed;
  delete s.rolledBack;
}

/** The record brought to what the host answers: `now` serves. */
function recorded(s: LaunchState, now: string) {
  if (!s.live || s.live.deployId === now) return;
  // what was taken down is not put up again by a tick
  s.rolledBack ??= s.live.stamp;
  let was: Released | undefined = s.previous;
  while (was && was.deployId !== now) was = was.earlier;
  delete s.previous;
  if (!was) {
    delete s.live;
    return;
  }
  const { earlier, ...live } = was;
  s.live = live;
  if (earlier) s.previous = earlier;
}

/** Whether the order holds what a way back is made from. */
const kept = (s: LaunchState) => s.place !== undefined && Boolean(
  s.release?.live || s.release?.pending || s.switch?.history?.length
  || s.switch?.unproved || s.switch?.backing);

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
      message: s.rolledBack ? "our release was already taken back, so "
        + "there is nothing more to undo"
        : "nothing published here can be undone" };
  }
  if (s.live && !kept(s)) {
    return { ok: false, code: "unmatched-release", next: "triage",
      message: "this release was recorded before we kept what a way back "
        + "needs, so nothing was changed and the record stays as it is" };
  }
  const out = await onHost(i, async (a) => {
    // saved once, below, together with what is then recorded as live
    if (!a.releases) return takeOut(switching(i, a));
    const r = releasing(i, a);
    const ours = r.state.pending ?? r.state.live;
    if (ours && await lockedOnOurs(a, ours)) {
      return { code: "nothing-changed", host: "locked", why: "publishing "
        + "is locked in your Netlify site, so the way back was not made. "
        + "Unlock it there first" };
    }
    return ours ? takeBack({ ...r, save: () => {} }, ours)
      : { code: "nothing-changed", why: "no release of ours is live" };
  });
  return said(i, out);
}

/** A lock the client put on our release is theirs to lift. */
async function lockedOnOurs(a: HostAdapter,
  ours: { id?: string; mark: string }) {
  const host = a.releases!;
  if (!await host.locked?.()) return false;
  const now = await host.current();
  return now === ours.id || await host.marked(now, ours.mark);
}

/** What a way back came to; only what the host shows is recorded. */
function said(i: BackInput, out: Outcome) {
  const s = i.state;
  if (out.code === "stuck") {
    if (out.held) hold(s, printOf(s), Date.now(), "not-restored", out.why);
    i.save(s);
    return stuck(out.why, out.host);
  }
  if (out.code === "theirs-live") {
    theirsLive(s, out.print, Date.now(), out.why);
    (i.finish ?? i.save)(s);
    return { ok: false as const, code: "theirs-live", next: "triage" as const,
      message: out.why };
  }
  if (out.code === "nothing-changed" && out.host) {
    const next = out.host === "locked" ? "triage" as const
      : "client" as const;
    return { ok: false as const, code: out.host, next, message: out.why };
  }
  // one that failed before this way back does not go up by itself after it
  if (out.code === "put-back" && s.failed && !s.failed.code) {
    s.failed = { ...s.failed, n: MOST };
  }
  const still = s.live?.deployId;
  const now = "now" in out ? out.now : undefined;
  if (now !== undefined) recorded(s, now);
  (i.finish ?? i.save)(s);
  if (out.code !== "put-back" || (still !== undefined && now === still)) {
    return { ok: false as const, code: "nothing-to-roll-back",
      next: "triage" as const,
      message: `nothing was changed: ${"why" in out ? out.why : ""}` };
  }
  return ok({ earlier: true });
}

/** A fault of the host's passes: the way back is tried again. */
const PASSING = ["host-error", "rate-limited"];
const stuck = (why: string, host?: string) => ({ ok: false as const,
  code: ["no-earlier-version", "locked", "too-far-back"].includes(host ?? "")
    ? host! : "not-restored",
  next: PASSING.includes(host ?? "") ? "retry" as const : "triage" as const,
  message: why });
