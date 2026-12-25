// Cloudflare Pages: a run that stopped after the deploy left a release of
// ours up that nothing has read. The next run takes it back before
// anything else; a first launch has nothing to go back to, so it waits.
import { ok, refuse, type Answer } from "../answer";
import { HostError } from "../adapter";
import { withAccount, type DeployOptions } from "../credential";
import { account, restoreWorker } from "./account";
import { namesOf } from "./names";
import type { LaunchState } from "./state";

/** After this many failed tries it is the team's matter. */
const TRIES = 3;

export type SettleInput = { options: DeployOptions; job: string;
  host: { client: string; ref: string; accountId: string };
  state: LaunchState; save(s: LaunchState): void };

export const pagesUnsettled = (s: LaunchState) =>
  Boolean(s.asked && s.pages);

export async function settlePages(i: SettleInput): Promise<Answer> {
  if (!pagesUnsettled(i.state)) return ok({});
  const { mark, before } = i.state.pages!;
  const names = namesOf(i.job, "live");
  const done = await withAccount(i.options, { client: i.host.client,
    ref: i.host.ref, type: "cloudflare", facts: {
      accountId: i.host.accountId, projectName: names.project } },
  async (http, a) => {
    const now = await a.backup();
    // not the release that is up: nothing of this run's is unchecked
    if (now.liveMark !== mark) return {};
    if (!before) throw new HostError("no-earlier-version",
      "our first release is up and has not been checked");
    await a.rollback({ backup: { files: [], notes: [], limits: [],
      liveRef: before, mark }, deployed: { id: now.liveRef!, url: "",
      target: "live", created: [] } });
    const form = i.state.prepared?.before;
    if (form) await restoreWorker(account(http, i.host.accountId),
      names.script, form);
    delete i.state.prepared;
    return {};
  });
  if (done.ok) {
    delete i.state.asked;
    i.save(i.state);
    return ok({});
  }
  const tries = (i.state.pages!.tries ?? 0) + 1;
  i.state.pages = { mark, before, tries };
  i.save(i.state);
  return refuse(tries < TRIES ? "settling" : "not-restored",
    `a release of ours that was not checked may be up: ${done.message}`,
    tries < TRIES ? "retry" : "triage");
}
