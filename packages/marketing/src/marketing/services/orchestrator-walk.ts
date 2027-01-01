// One walk over a client: the lease, then read, plan and take a step
// until nothing is left for an agent.
import { marketingUnplannedStills } from "./still-remade";
import { marketingHeldForFiles, marketingReadFilesSteps }
  from "./awaited-steps";
import { marketingSlotGone } from "./slot-live";
import { marketingBriefSteps } from "./orchestrator-brief-jobs";
import type { MarketingStep } from "@payroll/engine/marketing";
import { marketingOk, marketingRefuse, type MarketingAnswer } from "../ports";
import { marketingKeyedId } from "./common";
import type {
  MarketingOrchestratorCode, MarketingOrchestratorDeps,
  MarketingOrchestratorOptions, MarketingOrchestratorPorts,
  MarketingWalk,
} from "./orchestrator";
import {
  marketingReadView, type MarketingView,
} from "./orchestrator-facts";
import { marketingTakeBatch } from "./orchestrator-batch";
import { marketingTakeUp } from "./orchestrator-run";
import { marketingMeetingTurn } from "./orchestrator-meeting";
import { marketingExpertApprovals } from "./queue-expert";
import { marketingByDependency } from "./orchestrator-order";
import { marketingServiceSteps } from "./orchestrator-service-steps";
import { marketingPaidGate } from "./orchestrator-paid-gate";
import {
  marketingIsSeatRelease, marketingSeatReleases,
} from "./orchestrator-seat-release";
import { marketingBriefYesGiven } from "./orchestrator-brief-yes";
import { marketingConsultSteps } from "./orchestrator-consult";
import { marketingOwnOwedTold } from "./talks-own-owed";
import { marketingUnansweredTold } from "./paid-unanswered";
import { marketingAlarmTask, marketingFigureSteps }
  from "./orchestrator-figures";
import {
  marketingOpenerOf, marketingStepsOf, marketingTriggers,
} from "./orchestrator-steps";
import {
  marketingOpening, marketingOpeningOver,
} from "./orchestrator-opening";
import { marketingUnmadeTold } from "./sent-back-unmade";
import { marketingKeptAll, marketingUnreadTell } from "./talks-read";

/** What a walk is made of. */
export type MarketingWalkEnv = {
  ports: MarketingOrchestratorPorts; deps: MarketingOrchestratorDeps;
  options: MarketingOrchestratorOptions; owner: string;
};
type Walked = MarketingAnswer<{ walk: MarketingWalk },
  MarketingOrchestratorCode>;
const isAgent = (s: MarketingStep) => s.by !== "person" && s.by !== "client"
  && !marketingIsSeatRelease(s);

const factsOf = (period: string) => `the facts of ${period}`;

async function failClosed(e: MarketingWalkEnv, client: string,
  period: string, message: string) {
  const now = await e.ports.clock.now();
  const at = now.ok ? now.instant : "1970-01-01T00:00:00.000Z";
  const since = await marketingOpening(e.ports.store, client,
    factsOf(period), at, at);
  await e.ports.notify.put(client, { to: { kind: "operator" },
    kind: "operator-advice", refersTo: [marketingKeyedId("facts", client,
      period)], idempotencyKey: marketingKeyedId("facts-outage", client,
      period, since) });
  return marketingRefuse("facts-unreadable" as const, message);
}

type Held = { lost: () => boolean; stop: () => void };

/** Renews the lease; a refusal is tried once more, then the lease is
 * counted as lost and the rest is left for the next walk. */
async function renew(e: MarketingWalkEnv, client: string,
  holder: string): Promise<boolean> {
  for (let i = 0; i < 2; i += 1) {
    const r = await e.ports.store.renewRunLease(e.deps.run, client,
      { owner: holder, ttlSeconds: e.options.leaseSeconds ?? 300,
        purpose: "orchestrator" });
    if (r.ok) return true;
  }
  return false;
}

/** Keeps the lease through a long batch, a third of its life apart. */
function keep(e: MarketingWalkEnv, client: string, holder: string): Held {
  let lost = false;
  const every = Math.max(1, (e.options.leaseSeconds ?? 300) * 1000 / 3);
  const t = setInterval(() => {
    void renew(e, client, holder).then((ok) => { if (!ok) lost = true; });
  }, every);
  t.unref();
  return { lost: () => lost, stop: () => clearInterval(t) };
}

async function loop(e: MarketingWalkEnv, client: string, period: string,
  holder: string): Promise<Walked> {
  const w: MarketingWalk = { skipped: false, ran: [], stopped: [],
    waiting: [], boundReached: false };
  const { ports, options } = e;
  const held = keep(e, client, holder);
  const resting = new Set<string>();
  try {
    for (let batch = 1; ; batch += 1) {
      if (held.lost() || !await renew(e, client, holder)) {
        return marketingOk({ walk: w });
      }
      if (batch === 1) {
        await marketingTakeUp(ports, e.deps, client, period);
      }
      const v = await marketingReadView(ports, ports.store, client, period);
      if (!v.ok) return failClosed(e, client, period, v.message);
      const trig = await marketingTriggers(ports.store, v.view)
        .catch((x: Error) => x.message);
      const clock = await ports.clock.now();
      // every read that keeps failing has its row, whoever met it
      if (clock.ok) {
        await marketingUnreadTell(ports.store, client, clock.instant);
      }
      if (typeof trig === "string") {
        return failClosed(e, client, period, trig);
      }
      // no set-up: nothing is planned, and the talks still run
      const talksOnly = v.view.setupMissing || options.talksOnly === true;
      const s = talksOnly
        ? { ok: true as const, steps: [] as MarketingStep[] }
        : marketingStepsOf(v.view, trig);
      if (!s.ok) return failClosed(e, client, period, s.message);
      await marketingOpeningOver(ports.store, client, factsOf(period));
      const at = await ports.clock.now();
      if (at.ok && !talksOnly) {
        s.steps.push(...await marketingFigureSteps(ports.store, client,
          period, at.instant));
      }
      s.steps.push(...await marketingConsultSteps(ports.store, client,
        period, talksOnly));
      if (at.ok) {
        await marketingOwnOwedTold(ports.store, client, at.instant);
        await marketingUnansweredTold(ports.store, client, at.instant);
      }
      s.steps = await marketingBriefSteps(ports.store, v.view, s.steps);
      s.steps = marketingByDependency(await marketingServiceSteps(
        ports.store, v.view, s.steps, at.ok ? at.instant : undefined));
      // after the orders' own steps, which replace every slot's step
      if (!talksOnly) {
        s.steps.push(...await marketingUnplannedStills(ports.store, client,
          v.view.docs), ...await marketingReadFilesSteps(ports.store,
          client));
      }
      // a slot no longer live opens no task
      s.steps = s.steps.filter((x) => !x.key || !marketingSlotGone(
        v.view.docs, x.key, { period: x.period,
          jobNumber: marketingOpenerOf(v.view, x)?.jobNumber }));
      s.steps = await marketingHeldForFiles(ports.store, client, s.steps,
        (x) => marketingOpenerOf(v.view, x)?.jobNumber);
      // before the paid gate: a step held for payment is not unmade
      if (at.ok) {
        await marketingUnmadeTold(ports.store, client, s.steps, at.instant);
      }
      const paid = await marketingPaidGate(ports.store, client, period,
        s.steps);
      s.steps = paid.steps;
      const only = options.only;
      const inside = (x: { artifact: string }) =>
        only === undefined || only.includes(x.artifact);
      if (only !== undefined) w.left = s.steps.filter((x) => !inside(x));
      w.waiting = s.steps.filter((x) => !isAgent(x)
        && !marketingIsSeatRelease(x) && inside(x));
      // the client's yes in the chat stands on the brief: nothing more
      // of theirs is waited for
      if (await marketingBriefYesGiven(ports, v.view) > 0) continue;
      // a release the document's own seat makes is made by the walk
      const sr = await marketingSeatReleases(ports,
        v.view, s.steps.filter(marketingIsSeatRelease));
      if (sr.released > 0) continue;
      for (const x of sr.refused) w.stopped.push(x);
      // told once, however often the walk reads the steps again
      w.stopped.push(...paid.waits.filter((x) =>
        !w.stopped.some((y) => y.task === x.task)));
      // the client's own choice to let the expert decide, asked first
      const ex = await marketingExpertApprovals(ports, v.view, w.waiting);
      w.held = marketingHeldAfter(w.held, ex.held);
      if (ex.approved > 0) continue;
      const mt = await marketingMeetingTurn(e, client, period, w, batch);
      if (mt === "bound") return marketingOk({ walk: w });
      if (mt === "went") continue;
      const todo = (options.order ?? ((x) => [...x]))(
        s.steps.filter((x) => isAgent(x) && inside(x)));
      if (await marketingTakeBatch(e, v.view, todo, w, batch, resting)
        !== "went") {
        return marketingOk({ walk: w });
      }
    }
  } finally { held.stop(); }
}

/** The pieces a walk holds: those the judge's loop held, with their
 * verdicts, stay; what the expert could not approve is as last asked. */
export const marketingHeldAfter = (held: MarketingWalk["held"],
  expert: NonNullable<MarketingWalk["held"]>) =>
  [...(held ?? []).filter((h) => h.verdicts !== undefined), ...expert];

/** Takes the client's run lease, walks, and gives the lease back. */
export async function marketingWalk(e: MarketingWalkEnv, client: string,
  period: string): Promise<Walked> {
  // One lease holder for each walk: the same owner renews, so two walks
  // of one orchestrator at once would both be let in.
  const holder = `${e.owner}:${crypto.randomUUID()}`;
  const lease = await e.ports.store.acquireRunLease(e.deps.run, client,
    { owner: holder, ttlSeconds: e.options.leaseSeconds ?? 300,
      purpose: "orchestrator" });
  if (!lease.ok) {
    return lease.code === "lease-held" ? marketingOk({ walk: { skipped:
      true, ran: [], stopped: [], waiting: [], boundReached: false } })
      : marketingRefuse("store-failed", lease.message);
  }
  try {
    return await loop(e, client, period, holder);
  } finally {
    await e.ports.store.releaseRunLease(e.deps.run, client,
      { owner: holder, purpose: "orchestrator" });
  }
}

/** Under the client's run lease, keeps the runs placed earlier and
 * since ended. A client another process holds is left: that process
 * takes them up. */
export async function marketingCollect(e: MarketingWalkEnv, client: string,
  period: string): Promise<number> {
  // nothing running: no run to take up, and no lease to take
  const open = await marketingKeptAll(e.ports.store, client, "task",
    (x) => x.state === "running"
      && (x.period === period || x.artifact === "consult"
        || marketingAlarmTask(x)));
  const starts = await marketingKeptAll(e.ports.store, client, "run-start");
  if (open.is === "unread" || starts.is === "unread") {
    const at = await e.ports.clock.now();
    if (at.ok) {
      await marketingUnreadTell(e.ports.store, client, at.instant);
    }
    return 0;
  }
  if (open.records.length === 0 && starts.records.length === 0) return 0;
  const holder = `${e.owner}:${crypto.randomUUID()}`;
  const lease = await e.ports.store.acquireRunLease(e.deps.run, client,
    { owner: holder, ttlSeconds: e.options.leaseSeconds ?? 300,
      purpose: "orchestrator" });
  if (!lease.ok) return 0;
  try {
    return await marketingTakeUp(e.ports, e.deps, client, period);
  } finally {
    await e.ports.store.releaseRunLease(e.deps.run, client,
      { owner: holder, purpose: "orchestrator" });
  }
}
