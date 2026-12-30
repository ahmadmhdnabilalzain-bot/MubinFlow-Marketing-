// The production runner: ticks everything that comes by the clock, with
// no person. It starts with the host's worker process. A tick looks at
// each step; a step whose slot is free and not yet taken is taken and run.
// Any number of hosts may tick at once over one database: each slot of
// each step is taken by one of them (runner-lease), so no step runs twice.
// A step that throws is noted and tried again at its next slot; one that
// fails never stops the others.
import { untilFree } from "../../../tools/lib/file-lock.mjs";
import type { ProdHost } from "./build";
import { idFrom, logError } from "./error-log";
import { hostId } from "./host-id";
import { pause } from "./pause";
import { stepRan } from "./stopped";
import { claim, finish, slotOf, sweep } from "./runner-lease";
import { runnerSteps, type RunnerStep, type RunnerWiring }
  from "./runner-steps";

export type TickReport = { step: string; ran: boolean; error?: string }[];

/** One tick: every step whose slot this runner can take. */
export async function runnerTick(h: ProdHost, steps: RunnerStep[],
  owner: string): Promise<TickReport> {
  const out: TickReport = [];
  for (const s of steps) {
    const slot = slotOf(h.time.ms(), s.everyMs);
    if (!await claim(h.db, s.id, slot, owner, h.time.iso())) {
      out.push({ step: s.id, ran: false });
      continue;
    }
    try {
      await untilFree(() => s.run());
      await finish(h.db, s.id, slot, owner, h.time.iso(), "done");
      await stepRan(h, s.id).catch(() => undefined);
      out.push({ step: s.id, ran: true });
    } catch (x) {
      logError(x, { correlationId: idFrom(s.id, String(slot)),
        step: s.id, owner, ts: h.time.iso() });
      const error = String((x as Error)?.message ?? x);
      await finish(h.db, s.id, slot, owner, h.time.iso(), `failed: ${error}`);
      await stepRan(h, s.id, error, s.agent).catch(() => undefined);
      out.push({ step: s.id, ran: true, error });
    }
  }
  await sweep(h.db, h.time.ms()).catch(() => undefined);
  return out;
}

/** The steps that spend money or wait on a model: they stay in one
 * lane, one after another, under one owner's leases. */
const LONG: ReadonlySet<string> = new Set(["paid", "jobs", "tool-wait",
  "read-back", "team-decide", "site-bar"]);

/** The long steps together; every other step by itself, so that none
 * waits for a long one. */
export function lanesOf(steps: RunnerStep[]): RunnerStep[][] {
  const long = steps.filter((s) => LONG.has(s.id));
  return [...long.length ? [long] : [],
    ...steps.filter((s) => !LONG.has(s.id)).map((s) => [s])];
}

type Serve = { id?: string; tickMs?: number; log?: (l: string) => void };

/** One lane: ticks every `tickMs` until told to stop. */
async function lane(h: ProdHost, steps: RunnerStep[], owner: string,
  signal: AbortSignal, o: Serve): Promise<void> {
  while (!signal.aborted) {
    const from = Date.now();
    const r = await runnerTick(h, steps, owner).catch((x) => {
      o.log?.(`runner: ${String(x)}`); return [];
    });
    for (const s of r) if (s.error) o.log?.(`runner ${s.step}: ${s.error}`);
    // ticks keep their pace: a long one does not push the next one back
    await pause(Math.max(0, (o.tickMs ?? 60_000) - (Date.now() - from)),
      signal);
  }
}

/** Every lane of `steps`; ends when all have, each after its step. */
export async function serveSteps(h: ProdHost, steps: RunnerStep[],
  signal: AbortSignal, o: Serve = {}): Promise<void> {
  const owner = o.id ?? hostId("runner");
  await Promise.all(lanesOf(steps).map((l) =>
    lane(h, l, owner, signal, o)));
}

/** Ticks the host's steps until told to stop. */
export async function serveRunner(h: ProdHost, signal: AbortSignal,
  o: Serve & { wiring?: RunnerWiring } = {}): Promise<void> {
  const owner = o.id ?? hostId("runner");
  await serveSteps(h, runnerSteps(h, o.wiring, owner), signal,
    { ...o, id: owner });
}
