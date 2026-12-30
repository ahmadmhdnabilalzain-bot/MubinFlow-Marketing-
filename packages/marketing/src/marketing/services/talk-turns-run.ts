// The free talk turns of one client, run on their own. A walk reads a
// period's plan and waits where there is none; an unpaid client has none
// for a later day, and its intake talk must not wait with it.
import type { MarketingWalk } from "./orchestrator";
import {
  marketingExecuteStep, marketingStepPaid,
} from "./orchestrator-run";
import { marketingSetTask } from "./orchestrator-tasks";
import {
  marketingCollect, type MarketingWalkEnv,
} from "./orchestrator-walk";
import { marketingFreeTalkTurn } from "./talk-before-payment";
<<<<<<< HEAD
import { marketingKeptAll } from "./talks-read";
||||||| merged common ancestors
=======
import { marketingTalkDueAt, marketingTalkTask } from "./talks-unclosed";
>>>>>>> origin/claude/w-fourth-join

/** Runs each turn that is due: queued, held for payment, or failed with
 * a try left. A run that ended with its task still open (the process
 * died in between) is taken up first. Returns what ran. */
export async function marketingTalkTurns(e: MarketingWalkEnv,
  client: string): Promise<MarketingWalk> {
  const w: MarketingWalk = { skipped: false, ran: [], stopped: [],
    waiting: [], boundReached: false };
  const store = e.ports.store, retries = e.options.retries ?? 1;
  // no period: only the talks, of whatever period, are taken up
  await marketingCollect(e, client, "");
  const l = await marketingKeptAll(store, client, "task", (t) =>
    t.artifact === "consult"
    && (t.state === "queued" || t.state === "failed"
      || (t.state === "blocked" && t.blockedReason === "payment")));
  // unread: the next call runs them; the walk tells after three
  if (l.is === "unread") return w;
  for (const { record: t } of l.records) {
    if (!await marketingFreeTalkTurn(store, client, t.id)) continue;
    if (t.state === "failed") {
      const runs = await store.list(client, "agent-run",
        (r) => r.task === t.id);
      if (!runs.ok || runs.records.length > retries) {
        const at = await e.ports.clock.now();
        await marketingSetTask(store, client, t.id, "blocked",
          { reason: "failed-run", at: at.ok ? at.instant : t.createdAt });
        w.stopped.push({ task: t.id, why: "it was run and did not finish" });
        continue;
      }
    }
    await marketingExecuteStep(e.ports, e.deps, { task: t, paid: false,
      step: { kind: "start", artifact: "consult" as never,
        version: t.version, period: t.period, by: t.agent,
        ...(t.key === undefined ? {} : { key: t.key }) } }, w);
  }
  return w;
}

/** Gives each task blocked on a silent talk its one turn once its time
 * has come. Run by the pass that visits every client, on its clock. */
export async function marketingTalkWake(e: MarketingWalkEnv,
  client: string): Promise<void> {
  const now = await e.ports.clock.now();
  if (!now.ok) return;
  const store = e.ports.store;
  const l = await store.list(client, "task", (t) => marketingTalkTask(t)
    && t.state === "blocked" && t.blockedReason === "no-progress");
  if (!l.ok) return;
  const w: MarketingWalk = { skipped: false, ran: [], stopped: [],
    waiting: [], boundReached: false };
  for (const { record: t } of l.records) {
    const due = await marketingTalkDueAt(store, t,
      t.blockedAt ?? t.createdAt);
    if (due === undefined || Date.parse(now.instant) < Date.parse(due)) {
      continue;
    }
    if (!await marketingStepPaid(e.ports, e.deps, t, t.period, w,
      now.instant)) continue;
    await marketingExecuteStep(e.ports, e.deps, { task: t, paid: false,
      step: { kind: "start", artifact: t.artifact as never,
        version: t.version, period: t.period, by: t.agent,
        ...(t.key === undefined ? {} : { key: t.key }) } }, w);
  }
}
