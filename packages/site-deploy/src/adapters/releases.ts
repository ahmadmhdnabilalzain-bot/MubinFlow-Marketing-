// The way back on a host that keeps every release, by one rule: what
// serves production is changed only when it is our own release, one
// that carries our mark or whose id we were told. Only our own waiting
// builds are cancelled, and it is done only when the host says so.
import type { Restore } from "../adapter";
import { HostError } from "../adapter";

export type Releases = {
  /** The release serving production; "" for none. */
  current(): Promise<string>;
  /** Whether that release carries `mark`. */
  marked(id: string, mark: string): Promise<boolean>;
  /** Cancels those of ours not in a final state; how many it found. */
  cancelOurs(id: string, mark?: string, keptRef?: string): Promise<number>;
  promote(to: string): Promise<void>;
  /** Starts watching for a release of theirs that goes live while we
   * call `to`: asked after the call, it names one, or "". */
  watch(to: string, ours: { id: string; mark?: string | undefined }):
    Promise<() => Promise<string>>;
  /** Whether the client has stopped publishing on the host. */
  locked?(): Promise<boolean>;
  /** Whether `to` is further back than their plan can return. */
  beyond?(to: string): Promise<boolean>;
};

const TRIES = 8;
const timer = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export async function restoreRelease(host: Releases, r: Restore,
  sleep: (ms: number) => Promise<void> = timer): Promise<void> {
  const to = r.backup.liveRef ?? "";
  const { id } = r.deployed;
  const mark = r.backup.mark;
  if (to && await host.beyond?.(to)) {
    throw new HostError("too-far-back", "your Vercel plan can only go back "
      + "to the release just before the live one, and this one is older, "
      + "so nothing was changed");
  }
  // ours, and waiting: it must not go live after this, so it is looked
  // at again until none is left
  for (let n = 0; await host.cancelOurs(id, mark, to || undefined); n++) {
    if (n === TRIES) throw new HostError("not-restored", "a build of ours "
      + "is still waiting and could yet go live");
    await sleep(3000);
  }
  // watched from before the read, so nothing falls between the two
  const theirs = to ? await host.watch(to, { id, mark }) : undefined;
  const now = await host.current();
  if (now === to) return;
  if (!(now === id || (mark && now && await host.marked(now, mark)))) {
    throw new HostError("not-restored", `production serves ${now
      || "nothing"}, which we did not put there, so it was left alone`,
    now ? [now] : []);
  }
  if (!to) throw new HostError("no-earlier-version",
    "a first launch has no earlier version, and ours is still live");
  await host.promote(to);
  const reached = await serves(host, to, sleep);
  const landed = await theirs!();
  if (landed) await putTheirs(host, landed, sleep);
  // what a restore does to a lock is not written down: read again
  if (!reached && await host.locked?.()) {
    throw new HostError("locked", "publishing is locked in your Netlify "
      + "site, and the way back did not take");
  }
  if (!reached) throw new HostError("not-restored", `${to} was asked for, `
    + "but the host does not serve it yet", [now]);
}

async function serves(host: Releases, id: string,
  sleep: (ms: number) => Promise<void>) {
  for (let n = 0; n < TRIES; n++) {
    if (await host.current() === id) return true;
    await sleep(3000);
  }
  return false;
}

/** What they published as we went back is theirs to keep live. */
async function putTheirs(host: Releases, id: string,
  sleep: (ms: number) => Promise<void>): Promise<never> {
  if (await host.current() !== id) await host.promote(id);
  if (!await serves(host, id, sleep)) {
    throw new HostError("not-restored", `a release of yours (${id}) went `
      + "live as we went back, and the host does not serve it again yet");
  }
  throw new HostError("theirs-live", `a release of yours (${id}) went live `
    + "as we went back, so it is live again and the way back was not made",
  [id]);
}
