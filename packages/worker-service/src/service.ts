// The service: one process that takes every client forward. Each tick
// it makes the pieces that waited past their window approved, runs the
// jobs that are due, then walks the clients that have steps for an
// agent, in turn, within the limits. It does nothing that belongs to a
// person. Nothing it needs lives in memory: kill it at any moment and
// another process takes the work up when the leases lapse.
import { tellMissed } from "./client-messages";
import { randomUUID } from "node:crypto";
import { joinedJobs } from "./joined";
import { idFrom, logError } from "./error-log";
import { idle } from "./idle";
import { tellUnstarted } from "./order-begun";
import { delayFollow } from "./delay-lines";
import { orderNet } from "./order-net";
import { runJobs, type JobRan } from "./jobs";
import type { ServiceRecords } from "./records";
import {
  MARKETING_OPERATOR_BOOKS,
  marketingConsentDue, marketingMakePosts, marketingPublishingLog,
  marketingSilenceSweep, type MarketingSecondSeat,
} from "@payroll/marketing/marketing";
import { talkHoldsStep } from "./talk-holds";
import { approveBySilence, rulesOf, type SilenceDone }
  from "./silence";
import { spendGates, type WalkGate } from "./spend-gate";
import { serviceSettings, type ServiceSettings } from "./settings";
import { statusKeeper } from "./status";
import type { JobPorts, ServiceHost } from "./types";
import {
  marketingKeptAll, marketingUnreadTell,
} from "@payroll/marketing/marketing";
import { clientReads, WALK } from "./client-unread";
import {
  periodOf, readWork, runsIn, runsOn, type ClientWork,
} from "./work";
import { setupRow } from "./setup-row";

export type ServiceOptions = {
  host: ServiceHost; jobs?: JobPorts; records: ServiceRecords;
  /** Reads a client's words for consent, when a read is due again. */
  second?: MarketingSecondSeat | undefined;
  settings?: Partial<ServiceSettings>; owner?: string;
  log?: (line: string) => void;
  /** Runs the tick only while this host may (one host at a time); null
   * when another holds it. */
  single?: (run: () => Promise<TickReport>) => Promise<TickReport | null>;
  /** The payment gate for walks; the store's own facts if unset. */
  maySpend?: WalkGate;
  /** The clock's own work for one client (follow-up reminders, live
   * checks, queued messages): the scheduler, run by the system. */
  timed?: (client: string, at: string) => Promise<unknown>;
  /** The seats' answers to open support entries (LEDGER 4rm): once a
   * tick, over every client; absent: none are answered here. */
  support?: (at: string) => Promise<unknown>;
  /** The watch's ruled talks, once a tick, over every client. */
  watched?: (at: string) => Promise<unknown>;
  /** The clients' kept approvals our gate check could not finish, asked
   * again when due, once a tick (gate-kept.ts). */
  kept?: () => Promise<unknown>;
};

/** What one tick did. */
export type TickReport = {
  tick: number; clients: number; ran: number; walks: number;
  silence: (SilenceDone & { client: string })[];
  /** The posts the signed pieces of the client have: made or kept. */
  posts: { client: string; slot: string; platform: string;
    post: string }[];
  /** Held posts released by the rule. */
  pieces: { client: string; action: string; hours: number;
    window: number }[];
  jobs: (JobRan & { client: string })[];
  waiting: { client: string; why: string }[];
};

type Slots = { free: number; active: Set<Promise<void>> };

export function createService(o: ServiceOptions) {
  const settings = serviceSettings(o.settings);
  const owner = o.owner ?? `svc-${process.pid}-${randomUUID().slice(0, 8)}`;
  const { host, records } = o;
  const jobs = o.jobs ?? joinedJobs(host);
  const log = o.log ?? (() => undefined);
  const gate: WalkGate = o.maySpend
    ?? spendGates(host.ports.store, Date.now).walk;
  const keep = statusKeeper(records, { owner, settings,
    startedAt: new Date().toISOString() });
  const reads = clientReads(host, keep, log);
  let n = 0;

  const nowOf = async () => {
    const t = await host.ports.clock.now();
    const d = await host.ports.clock.localDate();
    return t.ok && d.ok ? { at: t.instant, date: d.date } : null;
  };

  /** Clients in the order they were last served: the longest waiting
   * first, so that none starves. */
  async function order(ids: string[]): Promise<string[]> {
    const seen = new Map((await records.list<{ at: string }>("served"))
      .map((r) => [r.key, r.value.at]));
    return [...ids].sort((a, b) => (seen.get(a) ?? "") < (seen.get(b) ?? "")
      ? -1 : (seen.get(a) ?? "") > (seen.get(b) ?? "") ? 1 : a < b ? -1 : 1);
  }

  async function walkOne(w: ClientWork, slots: Slots, p: number,
    report: TickReport, now: { at: string; date: string }) {
    const today = await runsOn(host.ports, w.client, now.date);
    // uncountable is not the day's limit: its own row tells the manager
    if (today === null) {
      const store = host.ports.store;
      await marketingKeptAll(store, w.client, "agent-run");
      await marketingUnreadTell(store, w.client, now.at);
      report.waiting.push({ client: w.client, why: "runs-unread" });
      return;
    }
    const left = settings.runsPerDay - today;
    if (left <= 0) {
      report.waiting.push({ client: w.client, why: "daily-runs" });
      await keep.client(w.client, now.at, { state: "waiting", why:
        `the day's limit of ${settings.runsPerDay} agent runs is reached`,
      open: w.agent.length });
      return;
    }
    const since = new Date().toISOString();
    keep.hb.running.push({ client: w.client, parallel: p, since });
    await keep.beat(since, { state: "working" });
    // the orchestrator's bound counts the period's runs: this turn's
    // share is added to what the period has used
    const used = await runsIn(host.ports, w.client, w.period) ?? 0;
    const r = await host.walk({ client: w.client, period: w.period, owner,
      parallel: p, maxRuns: used + Math.min(settings.runsPerTurn, left),
      periodRuns: settings.runsPerPeriod,
      maySpend: gate });
    keep.hb.running = keep.hb.running.filter((x) => x.client !== w.client);
    await records.put("served", w.client, { at: since });
    report.walks += 1;
    if (!r.ok) {
      report.waiting.push({ client: w.client, why: r.message });
      await keep.beat(since, { lastError: `${w.client}: ${r.message}` });
      // what the client's row says turns with what holds it now
      await keep.client(w.client, since, { state: "waiting",
        why: r.message, open: w.agent.length });
      return;
    }
    report.ran += r.walk.ran.length;
    const why = r.walk.skipped ? "held by another process"
      : r.walk.boundReached ? "more steps open: next turn"
        : r.walk.waiting.length > 0 ? "waiting for the client"
          : "up to date";
    if (r.walk.skipped) report.waiting.push({ client: w.client, why });
    await keep.client(w.client, since, { state: r.walk.skipped ? "held"
      : "walked", why, open: r.walk.waiting.length });
  }

  async function pool(work: ClientWork[], report: TickReport,
    now: { at: string; date: string }) {
    const slots: Slots = { free: settings.inAll, active: new Set() };
    for (const w of work) {
      let first = true;
      while (slots.free < 1) {
        if (first) {
          await keep.client(w.client, now.at, { state: "waiting", why:
            `all ${settings.inAll} steps are in use`, open: w.agent.length });
          first = false;
        }
        await Promise.race(slots.active);
      }
      const p = Math.min(settings.perClient, slots.free,
        Math.max(1, w.agent.length));
      slots.free -= p;
      const job: Promise<void> = walkOne(w, slots, p, report, now)
        .then(() => reads.passed(w.client, now.at, WALK))
        .catch((x) => {
          logError(x, { correlationId: idFrom(w.client, "walk", now.at),
            client: w.client, ts: now.at });
          const why = String((x as Error)?.message ?? x);
          report.waiting.push({ client: w.client, why });
          return reads.lost(w.client, why, now.at, WALK);
        })
        .finally(() => { slots.free += p; slots.active.delete(job); });
      slots.active.add(job);
    }
    await Promise.all(slots.active);
  }

  async function consentDue(client: string, at: string) {
    try {
      const win = (await rulesOf(records, client, host.ports)).silenceHours;
      await marketingConsentDue({ ...host.ports, second: o.second },
        client, at, typeof win === "number" ? win : 72);
    } catch (x) {
      log(`${client}: consent: ${String((x as Error)?.message ?? x)}`);
    }
  }

  async function perClient(client: string, period: string, now: {
    at: string; date: string }, report: TickReport, busy: Set<string>) {
    // consent's clock runs first: nothing later may skip it
    await consentDue(client, now.at);
    const held = busy.has(client) ? "its agent runs are in the queue"
      : await host.fileBusy?.(client) ? "a step is at work on its order"
        : null;
    if (held) {
      // nothing to take up or to place yet
      await keep.client(client, now.at, { state: "waiting", why: held,
        open: 0 });
      return undefined;
    }
    await host.collect?.(client, period);
    let r = await readWork(host.ports, client, period);
    // an alert that cannot be filed never stops the client's turn
    // a lost record is told to the team, though its talks go on
    await host.unreadable?.(client, !r.ok ? r.message : r.work.view.setupLost
      ? "records of the client are gone" : null)
      .catch((x) => log(`${client}: ${String(x)}`));
    if (!r.ok) {
      await reads.lost(client, r.message, now.at);
      return null;
    }
    await setupRow(host.ports.store, client, r.work.view, now.at,
      host.overdue?.bind(host), host.setUp?.bind(host));
    const freed = await talkHoldsStep(host.ports, records, client,
      r.work.view.today, now.at, {
        steps: [...r.work.agent, ...r.work.waiting],
        payHeld: async (c) => await host.payHeld?.(c).catch((x) =>
          (log(`${c}: held payment: ${String(x)}`), [])) ?? [] });
    await tellMissed({ host, records }, client).catch((x) =>
      log(`${client}: missed notices: ${String(x)}`));
    const done = await approveBySilence(host.ports, records, r.work, now.at);
    for (const d of done) report.silence.push({ ...d, client });
    const win = (await rulesOf(records, client, host.ports)).silenceHours;
    for (const d of await marketingSilenceSweep(host.ports, client,
      now.at, win)) report.pieces.push({ ...d, client });
    for (const m of await marketingMakePosts(host.ports.store, client,
      now.at, host.finishing?.bind(host))) {
      if (m.post) report.posts.push({ client, slot: m.slot,
        platform: m.platform, post: m.post });
      else if (m.noFile) report.waiting.push({ client,
        why: `${m.slot}: ${m.why}` });
    }
    await marketingPublishingLog(host.ports.store, client, now.at);
    if (done.length + freed.length > 0) {
      const again = await readWork(host.ports, client, period);
      if (again.ok) r = again;
    }
    const ran = await runJobs({ host, ports: jobs, records, settings,
      owner }, client, now.at);
    for (const j of ran) report.jobs.push({ ...j, client });
    // after the machines had their turn: what none of them began
    await tellUnstarted(host.ports.store, records, client, now.at);
    // and what none of them moves and nobody is asked about
    await orderNet({ host, ports: jobs, records, settings, owner }, client,
      now.at);
    await delayFollow({ host, ports: jobs, records, settings, owner }, client,
      now.at);
    await o.timed?.(client, now.at).catch((x) => {
      logError(x, { correlationId: idFrom(client, "timed", now.at),
        client, job: "timed", ts: now.at });
      log(`${client}: timed work: ${String((x as Error)?.message ?? x)}`);
    });
    if (r.work.agent.length === 0) {
      await keep.client(client, now.at, { state: "idle", why: r.work.waiting
        .length > 0 ? "waiting for the client" : "nothing is open",
      open: 0 });
      return undefined;
    }
    return r.work;
  }

  /** One pass over every client. */
  async function tick(): Promise<TickReport> {
    n += 1;
    const report: TickReport = { tick: n, clients: 0, ran: 0, walks: 0,
      silence: [], pieces: [], posts: [], jobs: [], waiting: [] };
    const now = await nowOf();
    if (now === null) {
      await keep.beat(new Date().toISOString(), { lastError: "no clock" });
      return report;
    }
    keep.hb.tick = n;
    await keep.beat(now.at, { state: "working" });
    const all = await host.ports.store.operatorViewClientIds();
    if (!all.ok) {
      await keep.beat(now.at, { state: "idle", lastError: all.message });
      return report;
    }
    const clients = all.clients
      .filter((c) => !MARKETING_OPERATOR_BOOKS.includes(c));
    report.clients = clients.length;
    const work: ClientWork[] = [];
    const busy = new Set(await host.busy?.().catch(() => []) ?? []);
    for (const c of await order(clients)) {
      try {
        const period = await periodOf(host.ports, c, now.date);
        const w = await perClient(c, period, now, report, busy);
        if (w) work.push(w);
        if (w !== null) await reads.passed(c, now.at);
      } catch (x) {
        logError(x, { correlationId: idFrom(c, "walk", now.at),
          client: c, ts: now.at });
        const why = String((x as Error)?.message ?? x);
        log(`${c}: ${why}`);
        await reads.lost(c, why, now.at);
      }
    }
    await pool(work, report, now);
    await dueActions(now.at);
    await hooked("support-answer", o.support, now.at);
    await hooked("watch-after", o.watched, now.at);
    await hooked("kept-approvals", o.kept, now.at);
    keep.hb.waiting = report.waiting.map((x) => ({ ...x, since: now.at }));
    await keep.beat(new Date().toISOString(), { state: "idle" });
    return report;
  }

  async function dueActions(at: string) {
    if (!host.runDue) return;
    const r = await host.runDue().catch((x) => ({ ok: false as const,
      message: String((x as Error)?.message ?? x) }));
    await records.put("job-state", "-/actions-due", { job: "actions-due",
      client: "-", slot: at, failures: 0, lastRunAt: at,
      ...(r.ok ? { lastOk: at, state: "done" }
        : { lastError: r.message, state: "retrying" }) });
  }

  /** A hook over every client, its outcome kept as its own job. */
  async function hooked(job: string,
    hook: ((at: string) => Promise<unknown>) | undefined, at: string) {
    if (!hook) return;
    const r = await hook(at).then((v) => ({ ok: true as const, v }),
      (x) => ({ ok: false as const, message: String(
        (x as Error)?.message ?? x) }));
    await records.put("job-state", `-/${job}`, { job, client: "-",
      slot: at, failures: 0, lastRunAt: at, ...(r.ok
        ? { lastOk: at, state: "done" }
        : { lastError: r.message, state: "retrying" }) });
  }

  /** What is due is asked for on a timer of its own, so that a tick held
   * up by one client's long step holds up no one's posts. */
  async function dueByClock(signal: AbortSignal) {
    while (!signal.aborted) {
      await nowOf().then((now) => now && dueActions(now.at))
        .catch((x) => log(`actions due: ${String(x)}`));
      await idle(settings.idleSeconds * 1000, signal);
    }
  }

  /** Ticks until told to stop; when a tick did nothing, waits. */
  async function run(signal: AbortSignal) {
    const due = host.runDue ? dueByClock(signal) : undefined;
    while (!signal.aborted) {
      // a tick that fails is logged and the next one runs
      // a long job beats too: working is not "not heard from"
      const until = Date.now() + settings.maxTickSeconds * 1000;
      const pulse = setInterval(() => {
        if (Date.now() > until) return clearInterval(pulse);
        void keep.beat(new Date().toISOString()).catch(() => undefined);
      }, settings.heartbeatSeconds * 250);
      const turn = o.single ? o.single(tick) : tick();
      const r = await turn.finally(() => clearInterval(pulse)).catch((x) => {
        const at = new Date().toISOString();
        logError(x, { correlationId: idFrom("tick", at), owner, ts: at });
        log(`tick: ${String((x as Error)?.message ?? x)}`);
        return null;
      });
      // waiting orders report a job every tick: only new work hurries
      if (r && r.ran + r.silence.length > 0) continue;
      await idle(settings.idleSeconds * 1000, signal);
    }
    await due;
    await keep.beat(new Date().toISOString(), { state: "stopped",
      running: [] });
  }

  return { owner, settings, tick, run, heartbeat: keep.hb };
}

/** The service as made. */
export type Service = ReturnType<typeof createService>;
