// The way back on a client's own host: from the copy kept before the
// publish wrote anything, after a stop part way or when asked later.
import { ok, refuse, type Answer } from "../answer";
import { HostError } from "../adapter";
import type { KeptBackups } from "../backup";
import { withHost, type DeployOptions, type HostRef }
  from "../credential";
import type { LaunchState } from "./state";

export type BackInput = { options: DeployOptions; host: HostRef;
  backups: KeptBackups; state: LaunchState; save(s: LaunchState): void };

/** Puts back what the kept copy holds. A first launch has nothing to go
 * back to on a host that keeps releases; that is said. */
async function restore(i: BackInput): Promise<Answer<{ earlier: boolean }>> {
  const kept = i.state.restore;
  const backup = kept && await i.backups.get(i.host.client, kept.takenAt);
  if (!kept || !backup) return refuse("not-restored", "no kept copy of the "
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
  kept.pending = false;
  i.save(i.state);
  return ok({ earlier: done.earlier });
}

/** Before anything else: a publish that stopped part way is undone. */
export async function restorePending(i: BackInput): Promise<Answer> {
  if (!i.state.restore?.pending) return ok({});
  const r = await restore(i);
  return r.ok ? ok({}) : r;
}

/** The last publish undone when someone asks. */
export async function rollbackElsewhere(i: BackInput):
  Promise<Answer<{ earlier: boolean }>> {
  if (!i.state.live) return refuse("nothing-to-roll-back",
    "nothing was published here", "retry");
  const r = await restore(i);
  if (!r.ok) return r;
  if (!r.earlier) return refuse("no-earlier-version", "there was no "
    + "earlier version to go back to", "triage");
  i.state.rolledBack = i.state.live.stamp;
  if (i.state.previous) i.state.live = i.state.previous;
  else delete i.state.live;
  delete i.state.previous;
  i.save(i.state);
  return r;
}
