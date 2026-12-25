// One step back: the pages and the form Worker of the version before.
// The build taken down is remembered, so no tick puts it up again.
import type { Answer } from "../answer";
import { ok } from "../answer";
import { withAccount, type DeployOptions } from "../credential";
import { account, restoreWorker } from "./account";
import { namesOf } from "./names";
import { theirsLive } from "./over";
import { stop, type LaunchState } from "./state";

export type BackInput = { options: DeployOptions; job: string;
  host: { client: string; ref: string; accountId: string };
  state: LaunchState; save(s: LaunchState): void };

export async function rollbackSite(i: BackInput):
  Promise<Answer<{ url: string }>> {
  const { live, previous } = i.state;
  // after one step back, "previous" is the build that was taken down
  const down = previous?.stamp === i.state.rolledBack;
  if (!live || !previous || down) return stop("nothing-to-roll-back",
    "there is no earlier version", "triage");
  const names = namesOf(i.job, "live");
  const done = await withAccount(i.options, { client: i.host.client,
    ref: i.host.ref, type: "cloudflare", facts: {
      accountId: i.host.accountId, projectName: names.project } },
  async (http, a) => {
    await a.rollback({ deployed: { id: live.deployId, url: live.url,
      target: "live", created: [] }, backup: { files: [], notes: [],
      limits: [], liveRef: previous.deployId } });
    if (previous.workerVersion) await restoreWorker(
      account(http, i.host.accountId), names.script,
      previous.workerVersion);
    return {};
  });
  if (!done.ok && done.code === "theirs-live") {
    theirsLive(i.state, live.fingerprint, Date.now(), done.message);
    i.save(i.state);
  }
  if (!done.ok) return done;
  i.state.live = previous;
  i.state.previous = live;
  i.state.rolledBack = live.stamp;
  delete i.state.prepared;
  i.save(i.state);
  return ok({ url: previous.url });
}
