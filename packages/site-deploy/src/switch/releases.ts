// Publishing and the way back on a host that keeps releases: ours is
// uploaded where no visitor sees it, checked there, made live by one
// call, and taken back only while it is still the live one.
import { createHash } from "node:crypto";
import type { HostAdapter, SiteFile } from "../adapter";
import { HostError } from "../adapter";
import type { Http } from "../http";
import { following } from "../launch/follow";
import { MARKER, type Redirect } from "./block";
import type { Outcome } from "./engine";
import { encoded, fetched } from "./folder";
import { shaOf } from "./hash";
import { liveFaults } from "./look";

export type ReleaseState = {
  /** The one being made live: written before the call that does it. */
  pending?: { mark: string; print: string; before: string; id?: string;
    /** The upload that is being made live. */
    up?: string;
    /** When the live release was last read before the call. */
    at?: number;
    /** Its pages could not be read before it went live. */
    unread?: boolean };
  /** Ours that is live, and what was live before it. */
  live?: LiveRelease | undefined };
export type LiveRelease = { id: string; mark: string; print: string;
  before: string;
  /** Seconds from the last read to ours being live. */
  gap?: number;
  /** Ours that it replaced, kept for the way back after this one. */
  earlier?: LiveRelease | undefined };
export type Releasing = { adapter: HostAdapter; domain: string; http: Http;
  state: ReleaseState; save(): void; random(): string; now(): number;
  sleep(ms: number): Promise<void> };

const TRIES = 20;
const why = (e: unknown) => e instanceof Error ? e.message : "a fault";
const base = (i: Releasing) => `https://${i.domain}`;

async function until(i: Releasing, done: () => Promise<boolean>) {
  for (let n = 0; n < TRIES; n++) {
    if (await done()) return true;
    await i.sleep(3000);
  }
  return false;
}

/** The host's own list of the upload against what we sent. */
async function listFaults(i: Releasing, id: string, files: SiteFile[]) {
  const listed = await i.adapter.releases!.files?.(id);
  if (!listed) return [];
  const sums = listed.map((x) => ({ ...x, path: `/${x.path}` }));
  return files.filter((f) => {
    const sha = createHash("sha1").update(f.bytes).digest("hex");
    return !sums.some((x) => x.path.endsWith(`/${f.path}`)
      && x.sha1 === sha);
  }).map((f) => f.path);
}

/** The pages of the upload before it is live. Where the host keeps such
 * an address behind its own login, its word that it is ready and its
 * list of files are the check, and that is recorded. */
async function uploadFaults(i: Releasing, id: string, url: string,
  files: SiteFile[]): Promise<{ bad: string[]; unread?: boolean }> {
  const bad: string[] = [];
  for (const f of files.filter((x) => x.path.endsWith(".html"))) {
    const got = await fetched(following(i.http, new URL(url).hostname),
      `${url}/${encoded(f.path.replace(/(^|\/)index\.html$/, "$1"))}`);
    if (got?.status === 401) {
      return { bad: await listFaults(i, id, files), unread: true };
    }
    if (got?.status !== 200 || shaOf(got.body) !== shaOf(f.bytes)) {
      bad.push(f.path);
    }
  }
  return { bad };
}

export async function publishRelease(i: Releasing, files: SiteFile[],
  print: string, redirects: Redirect[]): Promise<Outcome> {
  const host = i.adapter.releases!;
  try {
    const before = await host.current();
    const live = i.state.live;
    if (live?.print === print && live.id === before) {
      return { code: "already", name: before };
    }
    const mark = i.random();
    const all = [...files, { path: MARKER,
      bytes: new TextEncoder().encode(mark) }];
    const up = await host.upload(all, mark);
    if (!await until(i, async () => await host.ready(up.id) !== "waiting")
      || await host.ready(up.id) !== "ready") {
      return { code: "nothing-changed", why: "the upload did not finish" };
    }
    const { bad, unread } = await uploadFaults(i, up.id, up.url, files);
    if (bad.length) return { code: "nothing-changed",
      why: `the upload does not serve as it was sent: ${bad.join(", ")}` };
    i.state.pending = { mark, print, before, up: up.id, at: i.now(),
      ...(unread ? { unread } : {}) };
    i.save();
    // read again directly before the one call that goes live
    if (await host.current() !== before) {
      delete i.state.pending;
      i.save();
      return { code: "nothing-changed", host: "moved", why: "another "
        + "release went live while we prepared ours, so ours was not put "
        + "over it" };
    }
    i.state.pending.id = await host.goLive(up.id, mark);
    i.save();
    return await settleRelease(i, files, redirects);
  } catch (e) {
    if (i.state.pending) return await afterCall(i, files, redirects, e);
    return { code: "nothing-changed", why: why(e),
      ...(e instanceof HostError ? { host: e.code } : {}) };
  }
}

/** A call that went wrong: what is said comes from the host. */
async function afterCall(i: Releasing, files: SiteFile[],
  redirects: Redirect[], e: unknown): Promise<Outcome> {
  const code = e instanceof HostError ? { host: e.code } : {};
  try {
    const out = await settleRelease(i, files, redirects);
    return out.code === "nothing-changed"
      ? { ...out, why: `${out.why} (${why(e)})`, ...code } : out;
  } catch {
    return { code: "stuck", why: `${why(e)}; it is looked at again`, ...code };
  }
}

/** The release named `id` among ours that are kept. */
function kept(live: LiveRelease | undefined, id: string) {
  while (live && live.id !== id) live = live.earlier;
  return live;
}

/** A release that may or may not have gone live: the host is asked. */
export async function settleRelease(i: Releasing, files: SiteFile[] = [],
  redirects: Redirect[] = []): Promise<Outcome> {
  const host = i.adapter.releases!;
  const p = i.state.pending!;
  const serving = async () => {
    const now = await host.current();
    return now !== p.before && now !== ""
      && (now === p.id || await host.marked(now, p.mark));
  };
  if (p.id ? !await until(i, serving) : !await serving()) {
    // not live, and it must not become so later
    const now = await host.current();
    const back = await takeBack(i, p);
    if (now !== p.before && now !== "" && back.code === "stuck") {
      return theirs(i, p.print, now, "is live, and ours is not");
    }
    return back.code === "put-back" ? { code: "nothing-changed",
      why: "the host did not put our release live" } : back;
  }
  const id = await host.current();
  const gap = p.at === undefined ? undefined
    : Math.round((i.now() - p.at) / 1000);
  const meanwhile = (await host.newer?.(id, p.mark, p.up) ?? [])
    .filter((x) => x !== p.before);
  if (meanwhile.length) return giveWay(i, p, meanwhile[0]!);
  const bad = await liveFaults(following(i.http, i.domain), base(i), p.mark,
    files, i.random, redirects);
  if (bad.length) {
    const back = await takeBack(i, { ...p, id });
    return back.code === "put-back" ? { code: "put-back",
      why: bad.join("; ") } : back;
  }
  i.state.live = { id, mark: p.mark, print: p.print, before: p.before,
    ...(gap === undefined ? {} : { gap }),
    earlier: kept(i.state.live, p.before) };
  delete i.state.pending;
  i.save();
  return { code: "live", name: id, note: noteOf(gap, p.unread) };
}

const noteOf = (gap?: number, unread?: boolean) => [
  gap === undefined ? "" : `${gap} s between the last look at the live `
    + "release and ours being live",
  unread ? "the pages were not read before going live: the host keeps "
    + "the upload behind its own login, so its word that it was ready, and "
    + "its file list where it gives one, were the check" : ""]
  .filter(Boolean).join("; ");

function theirs(i: Releasing, print: string, id: string, how: string):
  Outcome {
  delete i.state.pending;
  delete i.state.live;
  i.save();
  return { code: "theirs-live", print,
    why: `a release of yours (${id}) ${how}` };
}

/** One of theirs became ready while ours was built, and ours is on top
 * of it: theirs is made the live one again, and it is said. */
async function giveWay(i: Releasing, p: { print: string },
  id: string): Promise<Outcome> {
  const host = i.adapter.releases!;
  try {
    await host.promote(id);
    if (!await until(i, async () => await host.current() === id)) {
      throw new Error("the host does not serve it yet");
    }
  } catch (e) {
    return { code: "stuck", why: `a release of yours (${id}) went live `
      + `while ours was building; ours is live now (${why(e)})` };
  }
  return theirs(i, p.print, id, "went live while ours was building, so it "
    + "is live again and ours is not");
}

/** To the release read before ours, only while ours is the live one. */
export async function takeBack(i: Releasing, ours: { id?: string;
  mark: string; before: string }): Promise<Outcome> {
  try {
    await i.adapter.rollback({ deployed: { id: ours.id ?? "", url: "",
      target: "live", created: [] }, backup: { files: [], notes: [],
      limits: [], liveRef: ours.before, mark: ours.mark } });
    delete i.state.pending;
    // what the host now serves stays on record when it is ours too
    i.state.live = kept(i.state.live, ours.before);
    i.save();
    return { code: "put-back", now: ours.before,
      why: "the release before ours is live" };
  } catch (e) {
    return { code: "stuck", why: why(e),
      ...(e instanceof HostError ? { host: e.code } : {}) };
  }
}
