// An action that fails inside a due-action pass and that nothing else
// tells an agent of has its own row, under the action's id. A post that
// ends unsent has its row already (worker-finish.ts). The row closes
// when a later pass finds that action done.
import { rowSeat } from "@payroll/contract";
import { clearMatter, fileMatter } from "@payroll/marketing-worker-service";
import type {
  MarketingStore, MarketingWorkerResult,
} from "@payroll/marketing/marketing";

/** The files of one host's team queue. */
type Env = Parameters<typeof fileMatter>[0];

export type ActionRows = { after(client: string,
  results: MarketingWorkerResult[]): Promise<string | undefined> };

/** The run could not be judged: the whole pass failed, not one action. */
const UNREAD = /unreadable|unavailable/;
const FAILED = ["held", "refused", "expired"];

export function actionRows(store: MarketingStore, env: Env,
  at: () => string): ActionRows {
  const key = (client: string, id: string) =>
    `${client}/stopped/action-${id}`;
  /** Rows of actions that have since been done are over. */
  async function closeDone(client: string) {
    const all = await store.list(client, "action", (a) => a.state === "done");
    if (!all.ok) throw new Error(`the actions cannot be read: ${all.code}`);
    for (const { record } of all.records) {
      await clearMatter(env, key(client, record.id));
    }
  }
  async function file(client: string, r: MarketingWorkerResult) {
    const a = await store.get(client, "action", r.action);
    if (!a.ok) throw new Error(`the action cannot be read: ${a.code}`);
    // a post that ends unsent already has its row
    if (FAILED.includes(r.outcome) && a.record.payload.type === "post") return;
    await fileMatter(env, key(client, r.action), { client, kind: "triage",
      at: at(), seat: rowSeat(a.record.agent, `the action ${r.action}`),
      reasons: [`The action ${r.action} did not go through: `
        + `${r.code ?? r.outcome}. This closes when it is done; if it `
        + "never will be, a person closes it."] });
  }
  return { async after(client, results) {
    await closeDone(client);
    let unread: string | undefined;
    for (const r of results) {
      if (r.outcome === "put-back" && UNREAD.test(r.code ?? "")) {
        unread = r.code;
      } else if (FAILED.includes(r.outcome) || r.code === "worker-fault") {
        await file(client, r);
      }
    }
    return unread;
  } };
}
