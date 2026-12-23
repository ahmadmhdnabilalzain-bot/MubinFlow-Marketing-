// The way back on a client's own host: from the copy kept before the
// publish wrote anything, after a stop part way or when asked later. A
// copy is put back only on the host and folder it was taken from.
import { ok, refuse, type Answer } from "../answer";
import { HostError } from "../adapter";
import type { KeptBackups } from "../backup";
import { withHost, type DeployOptions, type HostRef }
  from "../credential";
import type { Kept, LaunchState } from "./state";

/** The host and the folder or site on it, whatever key opens it. */
export const placeOf = (h: HostRef): string => [h.type, ...["host",
  "cpanelUser", "docroot", "folder", "username", "siteId", "teamId",
  "projectName"].map((f) =>
  h.facts[f])].filter(Boolean).join("|");

export type BackInput = { options: DeployOptions; host: HostRef;
  backups: KeptBackups; state: LaunchState; save(s: LaunchState): void;
  /** The build a half-done publish was of. */
  stamp?: string | undefined };

/** Puts back what a kept copy holds. A first launch has nothing to go
 * back to on a host that keeps releases; that is said. */
async function restore(i: BackInput, kept: Kept):
  Promise<Answer<{ earlier: boolean }>> {
  if (kept.place !== placeOf(i.host)) return refuse("not-restored",
    "the access now given is for another host or folder than the one "
    + "written to: nothing was put back there", "triage");
  const backup = await i.backups.get(i.host.client, kept.key);
  if (!backup) return refuse("not-restored", "no kept copy of the "
    + "earlier site was found: restore it from the host's own backup",
  "triage");
  const done = await withHost(i.options, i.host, async (a) => {
    try {
      await a.rollback({ backup, deployed: { id: kept.deployId ?? "",
        created: [], url: "", target: "live" } });
    } catch (e) {
      if (e instanceof HostError && e.code === "no-earlier-version") {
        return { earlier: false };
      }
      throw e;
    }
    return { earlier: true };
  });
  if (!done.ok) {
    const { files } = done as { files?: string[] };
    return { ...refuse("not-restored", "the old site was NOT restored: "
      + done.message, "triage"), ...(files ? { files } : {}) };
  }
  return ok({ earlier: done.earlier });
}

/** The live publish is taken back: what was before it stands. */
function takenBack(s: LaunchState): void {
  s.rolledBack = s.live!.stamp;
  if (s.previous) s.live = s.previous;
  else delete s.live;
  delete s.previous;
  if (s.backBefore) s.back = s.backBefore;
  else delete s.back;
  delete s.backBefore;
}

/** Before anything else: a publish that stopped part way, or a way back
 * that did, is finished. Until it is, the record stays. */
export async function restorePending(i: BackInput): Promise<Answer> {
  const s = i.state;
  if (!s.restore?.pending) return ok({});
  const r = await restore(i, s.restore);
  if (!r.ok) return r;
  if (!r.earlier) return refuse("no-earlier-version", "the first launch "
    + "went live and there is no earlier version to go back to: what we "
    + "put up is still live", "triage");
  if (s.restore.undo && s.live) takenBack(s);
  delete s.restore;
  i.save(s);
  return ok({});
}

/** Undone when someone asks: a half-done publish first, else the one
 * that is live. A copy put back is not put back twice. */
export async function rollbackElsewhere(i: BackInput):
  Promise<Answer<{ earlier: boolean }>> {
  const s = i.state;
  if (!s.restore?.pending) {
    if (!s.live || !s.back) return refuse("nothing-to-roll-back",
      "nothing published here can be undone", "retry");
    // written down first: a stop part way is finished, not forgotten
    s.restore = { ...s.back, pending: true, undo: true };
    i.save(s);
  }
  const halfDone = !s.restore.undo;
  const r = await restorePending(i);
  if (!r.ok) return r;
  if (halfDone && i.stamp) s.rolledBack = i.stamp;
  i.save(s);
  return ok({ earlier: true });
}

/** The team closes a restore that cannot be finished: what is on the
 * site is left as it is, nothing is written, and the build that was at
 * work is not put up again until it is built anew. */
export function closePending(s: LaunchState, stamp?: string): void {
  if (!s.restore?.pending) return;
  const built = s.restore.undo ? s.live?.stamp : stamp;
  if (built) s.rolledBack = built;
  // no way back can start from a site someone else now looks after
  delete s.back;
  delete s.backBefore;
  delete s.restore;
  delete s.draft;
}
