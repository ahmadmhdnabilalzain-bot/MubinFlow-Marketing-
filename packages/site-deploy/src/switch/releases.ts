// Publishing and the way back on a host that keeps releases: ours is
// uploaded where no visitor sees it, checked there, made live by one
// call, and taken back only while it is still the live one.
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
  pending?: { mark: string; print: string; before: string; id?: string };
  /** Ours that is live, and what was live before it. */
  live?: { id: string; mark: string; print: string; before: string } };
export type Releasing = { adapter: HostAdapter; domain: string; http: Http;
  state: ReleaseState; save(): void; random(): string;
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

/** The pages of the upload before it is live. Where the host keeps such
 * an address behind its own login, its word that it is ready stands. */
async function uploadFaults(i: Releasing, url: string, files: SiteFile[]) {
  const bad: string[] = [];
  for (const f of files.filter((x) => x.path.endsWith(".html"))) {
    const got = await fetched(following(i.http, new URL(url).hostname),
      `${url}/${encoded(f.path.replace(/(^|\/)index\.html$/, "$1"))}`);
    if (got?.status === 401) return [];
    if (got?.status !== 200 || shaOf(got.body) !== shaOf(f.bytes)) {
      bad.push(f.path);
    }
  }
  return bad;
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
    const bad = await uploadFaults(i, up.url, files);
    if (bad.length) return { code: "nothing-changed",
      why: `the upload does not serve as it was sent: ${bad.join(", ")}` };
    i.state.pending = { mark, print, before };
    i.save();
    // read again directly before the one call that goes live
    if (await host.current() !== before) {
      delete i.state.pending;
      i.save();
      return { code: "nothing-changed", why: "another release went live "
        + "while we prepared ours, so ours was not put over it" };
    }
    i.state.pending.id = await host.goLive(up.id, mark);
    i.save();
    return await settleRelease(i, files, redirects);
  } catch (e) {
    const code = e instanceof HostError ? { host: e.code } : {};
    if (!i.state.pending) return { code: "nothing-changed", why: why(e),
      ...code };
    return { code: "stuck", why: `${why(e)}; it is looked at again`, ...code };
  }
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
    const back = await takeBack(i, p);
    return back.code === "put-back" ? { code: "nothing-changed",
      why: "the host did not put our release live" } : back;
  }
  const id = await host.current();
  const bad = await liveFaults(following(i.http, i.domain), base(i), p.mark,
    files, i.random, redirects);
  if (bad.length) {
    const back = await takeBack(i, { ...p, id });
    return back.code === "put-back" ? { code: "put-back",
      why: bad.join("; ") } : back;
  }
  i.state.live = { id, mark: p.mark, print: p.print, before: p.before };
  delete i.state.pending;
  i.save();
  return { code: "live", name: id };
}

/** To the release read before ours, only while ours is the live one. */
export async function takeBack(i: Releasing, ours: { id?: string;
  mark: string; before: string }): Promise<Outcome> {
  try {
    await i.adapter.rollback({ deployed: { id: ours.id ?? "", url: "",
      target: "live", created: [] }, backup: { files: [], notes: [],
      limits: [], liveRef: ours.before, mark: ours.mark } });
    delete i.state.pending;
    delete i.state.live;
    i.save();
    return { code: "put-back", why: "the release before ours is live" };
  } catch (e) {
    return { code: "stuck", why: why(e),
      ...(e instanceof HostError ? { host: e.code } : {}) };
  }
}
