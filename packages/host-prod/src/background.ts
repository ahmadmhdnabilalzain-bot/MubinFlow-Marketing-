// What a host runs with nobody there (LEDGER 4qp, 4qt, 4qz): the clock's
// runner, and the worker with its queue, its passes and the service tick.
// Both are safe beside another host on the same database (slot claims and
// leases) and keep nothing in memory, so a restart takes the work up.
import type { ProdHost } from "./build";
import { serveRunner } from "./runner";
import { halfStarted, tellWork } from "./stopped";
import type { RunnerWiring } from "./runner-steps";
import { tickWatchStep } from "./tick-lease";
import { serveWorker } from "./worker";

export type BackgroundOptions = { wiring: RunnerWiring; id: string;
  env?: Record<string, string | undefined>; tickMs?: number;
  log?: (l: string) => void;
  /** Told the name of a half that failed, for the health address. */
  stopped?: (name: string) => void;
  /** A proof's stand-ins for the worker's model seats. */
  seats?: Pick<NonNullable<Parameters<typeof serveWorker>[2]>,
    "draft" | "watchSeats"> };

/** Runs until the signal aborts. `MARKETING_RUNNER=off` or
 * `MARKETING_WORKER=off` leaves that half to a process of its own. A half
 * that fails is logged, alerted to our team, told to `stopped`, and never
 * stops the other. */
export async function serveBackground(h: ProdHost, signal: AbortSignal,
  o: BackgroundOptions): Promise<void> {
  const env = o.env ?? process.env;
  const log = o.log ?? (() => undefined);
  const guard = async (name: string, half: () => Promise<void>) => {
    await halfStarted(h, name)
      .catch((e) => log(`the row of ${name} is not cleared: ${String(e)}`));
    await half().catch((x) => {
    o.stopped?.(name);
    log(`${name} stopped: ${String((x as Error)?.message ?? x)}`);
    return tellWork(h, "operations-manager",
      `work-stopped:${o.id}:${name}`, null,
      `${name} stopped`, `The ${name} of the app host stopped: its work `
      + "waits until the host is started again.")
      .catch((e) => log(`alert not filed: ${String(e)}`));
    });
  };
  const tickMs = o.tickMs ? { tickMs: o.tickMs } : {};
  await Promise.all([
    env["MARKETING_RUNNER"] === "off" ? undefined : guard("runner", () =>
      // a name of its own: with the worker's, one lease would let
      // both halves run a client's job at the same time
      serveRunner(h, signal, { id: `${o.id}-runner`, log, ...tickMs,
        wiring: { ...o.wiring, steps: [...(o.wiring.steps ?? []),
          tickWatchStep(h, env)] } })),
    env["MARKETING_WORKER"] === "off" ? undefined : guard("worker", () =>
      serveWorker(h, signal, { id: o.id, log, ...o.seats })),
  ]);
}
