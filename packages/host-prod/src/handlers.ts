// What each kind of unit does. The table of kinds, priorities and caps
// is data (config.ts); this file is only the handlers, one for each
// kind. A handler that finds a part not connected ends the unit as
// done with that note: a part that is off is a state, not a failure.
import { noTry } from "../../../tools/lib/seat-silence.mjs";
import { deliveryGate } from "./publish-gate";
import {
  marketingWorker, type FinishJob, type FinishPayload,
  type MarketingCapabilities, type MarketingPorts, type MarketingRunner,
} from "@payroll/marketing/marketing";
import type { MarketingTask } from "@payroll/contract";
import type { Handler, Outcome, Unit } from "@payroll/marketing-queue";
import { watchPass, type AlertBook, type HealthPort, type Notifier }
  from "@payroll/marketing-watch";
import {
  escalateAlarms, figuresJobs, type FigureDeps, type JobResult,
} from "@payroll/marketing-worker-service";
import { servicesRowsOver } from "./services-held";
import { lapseIfDead } from "./threads-renew";

/** What the handlers are built over. */
export type Work = {
  ports: MarketingPorts; cap: MarketingCapabilities;
  figures: FigureDeps; now: () => string;
  alerts: { port: HealthPort; book: AlertBook; notifiers: Notifier[] };
  /** The runner that really runs an agent, and its plan. */
  agent: Handler;
  /** Runs a queued act of finishing (`film_finish`); absent where the
   * host has no finishing runner. */
  finish?: (p: FinishPayload) => Promise<FinishJob>;
  /** The payment call-back, applied once; absent with no payments. */
  callback?: (body: string, signature: string) =>
  Promise<{ ok: boolean; code?: string; message?: string }>;
  /** LEDGER 4rp: takes a paid website order forward at once (the
   * worker's `orderNow`); absent, the kind ends as "not connected" and
   * the clock's tick takes the order on. */
  startOrder?: (client: string, order: string) =>
  Promise<{ ok: boolean; message?: string }>;
  /** The content order's profile study (LEDGER 4um): reads the pages
   * of an order and keeps the report; absent, the kind ends as "not
   * connected" (the host has no reader for pages). */
  study?: (client: string, order: string) =>
  Promise<{ ok: boolean; message?: string }>;
};

const nothing = { needs: [], costCeilingMicros: 0 };
const job = (run: (u: Unit) => Promise<Outcome>): Handler =>
  ({ plan: () => nothing, run: (u) => run(u) });

/** A job's answer as a unit's: not-connected ends as done. */
export function outcomeOf(r: JobResult): Outcome {
  if (r.ok) return { ok: true, result: { note: r.note ?? "done" } };
  return r.code === "not-connected"
    ? { ok: true, result: { notConnected: r.message } }
    : { ok: false, retryable: true, cause: `read: ${r.message}` };
}

type P = Record<string, string>;
const pay = (u: Unit) => (u.payload ?? {}) as P;

/** The handler of the kind `finish-act`: the unit's payload is the
 * act, whole; its result is the finished job, kept for the one who
 * waits. A host with no runner ends the unit as not connected. */
export function finishHandler(act?: (p: FinishPayload) =>
  Promise<FinishJob>): Handler {
  return job(async (u) => {
    const p = u.payload as FinishPayload;
    if (!act) return { ok: true, result: { job: { ...p.job,
      state: "not-connected", message: "no finishing runner on this "
        + "host" } } };
    return { ok: true, result: { job: await act(p) } };
  });
}

/** The handlers of every kind. */
export function kindHandlers(w: Work): Record<string, Handler> {
  const jobs = figuresJobs(w.figures);
  const worker = marketingWorker({ ...w.ports,
    connector: deliveryGate(w.ports.connector, w.ports.store) }, w.cap.worker);
  return {
    "agent-run": w.agent,
    "due-action": job(async (u) => {
      const r = await worker.runClient({ client: u.client });
      return r.ok ? { ok: true, result: { ran: r.results.length } }
        : { ok: false, retryable: true, cause: `worker: ${r.code}` };
    }),
    "daily-read": job(async (u) => outcomeOf(await jobs.readDay(
      u.client, pay(u).platform!, pay(u).day!))),
    "post-read": job(async (u) => outcomeOf(await jobs.readPost(
      u.client, pay(u).post!, (pay(u).mark ?? "72h") as never))),
    "alarm-pass": job(async (u) => {
      await servicesRowsOver(w.ports.store, u.client, w.now());
      return { ok: true,
        result: { sentUp: await escalateAlarms(w.figures, u.client) } };
    }),
    "alert-pass": job(async () => {
      const r = await watchPass({ ...w.alerts, now: w.now });
      return r.ok ? { ok: true, result: { raised: r.raised.length } }
        : r.code === "not-connected"
          ? { ok: true, result: { notConnected: r.message } }
          : { ok: false, retryable: true, cause: `health: ${r.code}` };
    }),
    "grant-renewal": job(async (u) => {
      const r = await w.ports.connector.refresh(w.cap.link, u.client,
        pay(u).platform as never);
      if (!r.ok) await lapseIfDead(w.ports.store, u.client,
        pay(u).platform, r.code, w.now());
      return r.ok ? { ok: true, result: { renewed: pay(u).platform } }
        : r.code === "not-linked"
          ? { ok: true, result: { notConnected: r.message } }
          : { ok: false, retryable: r.code !== "token-lapsed",
            cause: `renew: ${r.code}` };
    }),
    "finish-act": finishHandler(w.finish),
    "website-order-start": job(async (u) => {
      if (!w.startOrder) return { ok: true, result: { notConnected:
        "no order runner on this host: the next tick takes it" } };
      const r = await w.startOrder(u.client, pay(u).order!);
      if (r.ok && r.message) return { ok: true,
        result: { notConnected: r.message } };
      return r.ok ? { ok: true, result: { started: pay(u).order } }
        : { ok: false, retryable: true, cause: `start: ${r.message}` };
    }),
    "profile-study": job(async (u) => {
      if (!w.study) return { ok: true, result: { notConnected:
        "no page reader on this host: the study waits" } };
      const order = pay(u).order;
      if (!order) return { ok: false, retryable: false,
        cause: "study: no order in the unit" };
      const r = await w.study(u.client, order);
      return r.ok ? { ok: true, result: r.message
        ? { notConnected: r.message } : { studied: order } }
        : { ok: false, retryable: true, cause: `study: ${r.message}` };
    }),
    "payment-callback": job(async (u) => {
      if (!w.callback) return { ok: true,
        result: { notConnected: "payments: no provider" } };
      const r = await w.callback(pay(u).body!, pay(u).signature!);
      return r.ok ? { ok: true, result: { applied: true } }
        // a provider not readable just now is asked again
        : { ok: false, retryable: r.code === "not-connected",
          cause: `pay: ${r.message}` };
    }),
  };
}

const MINUTE = 60_000;
/** 10 minutes, one hour, six hours, then every six hours. */
const WAITS = [10, 60, 360];
const SILENT_ROW = 3;
const UNHEARD = /^unheard (\d+):/;

type Fault = { account?: unknown; held?: unknown; message?: string };
/** Tells the team of a run that cannot be had; null once it is. */
export type TeamRow = (u: Unit, why: string | null) => Promise<void>;

/** No answer, a refused key or a held door: no try; the clock asks again,
 * and the count stands on the unit's own cause. */
async function unheard(u: Unit, fault: Fault, team?: TeamRow):
  Promise<Outcome> {
  const n = Number(UNHEARD.exec(u.lastCause ?? "")?.[1] ?? 0) + 1;
  const why = String(fault.message ?? "no answer");
  if (fault.account || n >= SILENT_ROW) await team?.(u, why);
  return { ok: false, retryable: true, cause: `unheard ${n}: ${why}`,
    notATry: { waitMs: WAITS[Math.min(n, WAITS.length) - 1]! * MINUTE } };
}

/** The agent-run handler: the unit's payload is a task; the runner's
 * answer is kept whole as the unit's result, for the one who waits. */
export function agentHandler(runner: MarketingRunner, tools: (u: Unit) =>
Parameters<MarketingRunner["run"]>[1]["tools"], plan: (u: Unit) => {
  needs: { vendor: string; keyId: string; want: Record<string, number> }[];
  costCeilingMicros: number }, team?: TeamRow): Handler {
  return { plan,
    run: async (u): Promise<Outcome> => {
      const task = (u.payload as { task: MarketingTask }).task;
      // a runner may throw the fault or carry it as the refusal's cause
      const r = await runner.run(u.client, { task, tools: tools(u) })
        .catch((e: unknown) => {
          if (!noTry(e)) throw e;
          return { ok: false as const, code: "unavailable" as const,
            message: String((e as Error).message), cause: e };
        });
      const fault = (r as { cause?: unknown }).cause;
      if (!r.ok && noTry(fault)) {
        return unheard(u, fault as Fault, team);
      }
      if (r.ok && UNHEARD.test(u.lastCause ?? "")) await team?.(u, null);
      if (!r.ok) return { ok: false, cause: `${r.code}: ${r.message}`,
        retryable: r.code === "unavailable" };
      const run = r.run;
      return { ok: true, result: { run }, costMicros: run.actualCost,
        used: [{ requests: 1, "input-tokens": run.usage.inputTokens,
          "output-tokens": run.usage.outputTokens }] };
    } };
}
