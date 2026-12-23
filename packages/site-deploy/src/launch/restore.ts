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
  "cpanelUser", "docroot", "siteId", "teamId", "projectName"].map((f) =>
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
  if (!done.ok) return refuse("not-restored", "the old site was NOT "
    + `restored: ${done.message}`, "triage");
  return ok({ earlier: done.earlier });
}

/** Before anything else: a publish that stopped part way is undone. */
export async function restorePending(i: BackInput): Promise<Answer> {
  if (!i.state.restore?.pending) return ok({});
  const r = await restore(i, i.state.restore);
  if (!r.ok) return r;
  delete i.state.restore;
  i.save(i.state);
  return ok({});
}

/** Undone when someone asks: a half-done publish first, else the one
 * that is live. A copy put back is not put back twice. */
export async function rollbackElsewhere(i: BackInput):
  Promise<Answer<{ earlier: boolean }>> {
  const s = i.state;
  if (s.restore?.pending) {
    const undone = await restorePending(i);
    if (!undone.ok) return undone;
    if (i.stamp) s.rolledBack = i.stamp;
    i.save(s);
    return ok({ earlier: true });
  }
  if (!s.live || !s.back) return refuse("nothing-to-roll-back",
    "nothing published here can be undone", "retry");
  const r = await restore(i, s.back);
  if (!r.ok) return r;
  if (!r.earlier) return refuse("no-earlier-version", "there was no "
    + "earlier version to go back to", "triage");
  s.rolledBack = s.live.stamp;
  if (s.previous) s.live = s.previous;
  else delete s.live;
  delete s.previous;
  if (s.backBefore) s.back = s.backBefore;
  else delete s.back;
  delete s.backBefore;
  i.save(s);
  return r;
}
