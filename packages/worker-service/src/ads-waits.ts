// Whose wait an ad's wait is. The client's own film file is theirs to
// send; anything else that holds an ad (the watch held, the watcher
// failed, the signer refused) is ours.
import type { AdsState } from "./ads-core";

export const NO_FILE = "the film file behind your link has not come, or is "
  + "not confirmed as the same film: the ad is not placed until it is";

/** A signing that failed is ours, though the ad still names the file. */
const theirs = (s: AdsState, id: string) =>
  s.creatives[id]!.creative?.waiting === NO_FILE
  && !s.failures?.[`sign/${id}`];

const waiting = (s: AdsState) => Object.keys(s.creatives ?? {})
  .filter((id) => s.creatives[id]!.creative?.waiting);

export const oursHeld = (s: AdsState) =>
  waiting(s).filter((id) => !theirs(s, id));

/** Nothing is put to the client, and their film file is what an ad
 * waits for. */
export const filmAwaited = (s: AdsState) =>
  ["creatives", "running"].includes(s.step)
  && waiting(s).some((id) => theirs(s, id))
  && !Object.values(s.creatives)
    .some((c) => c.status === "shown" && !c.creative?.waiting);
