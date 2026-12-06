// One host from the merged parts: Store, Files and Audit on disk, the
// real runner, media and viewer when given, the demo connector and
// payments, a real clock. The run folder is outside the repository.
import {
  MarketingOperatorSettings, type MarketingTask,
} from "@payroll/contract";
import {
  marketingBilling, marketingFixture, marketingFlagger, marketingIntake,
  marketingMeter, marketingOk, marketingOrchestrator, marketingPlan,
  marketingQueue, marketingRefuse, marketingScriptedClassifier,
  marketingSwitches, marketingToolHost, type MarketingClock,
  type MarketingMedia, type MarketingPorts, type MarketingRunner,
  type MarketingViewer,
} from "@payroll/marketing/marketing";
import { openFileHost, type FileHost } from "@payroll/marketing-host-file";
import {
  createRunner, sdkSession, type ModelSession, type RunLimits,
} from "@payroll/marketing-runner";
import { hostDir } from "./ledger";
import { reader } from "./reader";
import { taskSink } from "./sinks";

/** What the caller chooses. Media and viewer may be absent: the "off"
 * forms are used then. */
export type PilotOptions = {
  folder: string;
  /** The repository root that holds `agents/` and `skills/`. */
  root: string;
  /** The model session of a task; the signed-in client if unset. */
  session?: (task: MarketingTask) => ModelSession;
  /** Path of the model client, if not on the path. */
  claude?: string;
  limits?: RunLimits;
  media?: MarketingMedia; viewer?: MarketingViewer;
  clock?: MarketingClock;
  /** Most runs for one client and period in one walk; 100 if unset. */
  maxRuns?: number;
  /** Seconds a walk holds the client; short, as the folder lock is
   * what keeps two processes apart. 5 if unset. */
  leaseSeconds?: number;
  /** Only for tests: lets the folder lie inside the repository. */
  allowInsideRepository?: boolean;
};

const LIMITS: RunLimits = { maxTurns: 60, maxSeconds: 900,
  maxCostMicros: 5_000_000 };

/** The clock of the machine; the Gulf date is four hours ahead. */
export function realClock(): MarketingClock {
  return {
    now: async () => ({ ok: true as const,
      instant: new Date().toISOString() }),
    localDate: async () => ({ ok: true as const, date: new Date(
      Date.now() + 4 * 3_600_000).toISOString().slice(0, 10) }),
  };
}

export type Pilot = Awaited<ReturnType<typeof build>>;

/** Opens the run folder's host and builds the services over it. */
export async function openPilot(o: PilotOptions) {
  const clock = o.clock ?? realClock();
  const r = await openFileHost(hostDir(o.folder), { clock,
    ...(o.allowInsideRepository ? { allowInsideRepository: true } : {}) });
  if (!r.ok) return marketingRefuse(r.code, r.message);
  return marketingOk({ pilot: build(o, r.host, clock) });
}

function build(o: PilotOptions, host: FileHost, clock: MarketingClock) {
  const limits = o.limits ?? LIMITS;
  const base = host.ports;
  const runner: MarketingRunner = { run: (client, input) =>
    createRunner({ root: o.root, limits, clock, ids: host.ids,
      session: o.session ? o.session(input.task)
        : sdkSession(o.claude),
      sink: taskSink(o.folder, input.task.id) }).run(client, input) };
  const ports: MarketingPorts = { ...base, runner,
    media: o.media ?? base.media, viewer: o.viewer ?? base.viewer };
  const settings = MarketingOperatorSettings.parse(
    marketingFixture("operator-settings"));
  const read = async () => settings;
  const meter = marketingMeter(ports, read);
  const flagger = marketingFlagger({ ...ports,
    classifier: marketingScriptedClassifier(() => undefined) });
  const tools = marketingToolHost(ports, flagger, {});
  const cap = host.capabilities;
  const billing = marketingBilling(ports, cap.billing, read);
  const rawPlan = marketingPlan(ports, billing, cap.billing);
  const orchestrator = (owner: string) => marketingOrchestrator(ports,
    { run: cap.run, tools, meter }, { owner,
      maxRuns: o.maxRuns ?? 100, leaseSeconds: o.leaseSeconds ?? 5 });
  return { host, ports, folder: o.folder, orchestrator,
    intake: marketingIntake(ports, { reader }),
    plan: rawPlan, queue: marketingQueue(ports, read),
    switches: marketingSwitches(ports),
    close: () => host.close() };
}
