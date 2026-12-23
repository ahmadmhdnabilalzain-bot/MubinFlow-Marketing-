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
};

const TRIES = 8;
const timer = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export async function restoreRelease(host: Releases, r: Restore,
  sleep: (ms: number) => Promise<void> = timer): Promise<void> {
  const to = r.backup.liveRef ?? "";
  const { id } = r.deployed;
  const mark = r.backup.mark;
  // ours, and waiting: it must not go live after this, so it is looked
  // at again until none is left
  for (let n = 0; await host.cancelOurs(id, mark, to || undefined); n++) {
    if (n === TRIES) throw new HostError("not-restored", "a build of ours "
      + "is still waiting and could yet go live");
    await sleep(3000);
  }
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
  for (let n = 0; n < TRIES; n++) {
    if (await host.current() === to) return;
    await sleep(3000);
  }
  throw new HostError("not-restored", `${to} was asked for, but the host `
    + "does not serve it yet", [now]);
}
