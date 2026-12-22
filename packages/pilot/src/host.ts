// One host from the merged parts: Store, Files and Audit on disk, the
// real runner, media and viewer when given, the demo connector and
// payments, a real clock. The run folder is outside the repository.
import {
  MarketingOperatorSettings, type MarketingContentKind,
  type MarketingTask,
} from "@payroll/contract";
import {
  marketingFixture, marketingFlagger, marketingOk, marketingRefuse,
  marketingScriptedClassifier, marketingServices, marketingToolHost,
  type MarketingClock,
  type MarketingAdapterCapability, type MarketingFiles,
  type MarketingMedia, type MarketingMemoryHost, type MarketingPorts,
  type MarketingRunner, type MarketingSecrets, type MarketingSite,
  type MarketingViewer, type MarketingGateConfig,
  marketingScreenFromClassifier, type MarketingClassifier,
  type MarketingIntakeScreen, type MarketingIntakeSorter,
  type FinishRunner,
} from "@payroll/marketing/marketing";
import { openFileHost } from "@payroll/marketing-host-file";
import { openPgHost, type SqlRunner } from "@payroll/marketing-host-pg";
import {
  createRunner, doorSession, modelSorter, sdkAsk, sdkSession,
  storedServices,
  type ModelSession, type RunLimits,
} from "@payroll/marketing-runner";
import { finishRunner } from "@payroll/marketing-finish";
import { createStudioMedia } from "@payroll/marketing-media-studio";
import { createSiteLook } from "@payroll/marketing-site-look";
import {
  createFrameViewer, defaultViewerModel, type ViewerEvent,
} from "@payroll/marketing-viewer-frames";
import {
  createIntakeReader, sdkSee, type ReaderLimits, type See,
} from "@payroll/marketing-intake-reader";
import { hostDir, noteRead, noteViewer } from "./ledger";
import { withPictures } from "./pictures";
import { openSources, type OpenedSources, type PilotSources }
  from "./real";
import { taskSink } from "./sinks";

// what these calls make or judge, for the guides (4zn)
const ACTIONS = ["client-message", "client-question"];

/** What a viewer that calls a provider needs of the host: the secrets
 * and the adapter capability to open its key. */
export type ViewerHost = { secrets: MarketingSecrets;
  adapter: MarketingAdapterCapability };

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
  /** The owner's price of a piece of each kind, in fils (4ml). Unset: no
   * price is set, and the sizing is unavailable (4ro: prices wait). Only
   * a test of the sizing sets it. */
  ownerPriceFils?: Partial<Record<MarketingContentKind, number>>;
  /** The media and viewer ports. Unset: the studio's media and the
   * frame viewer, over this host's files. `false`: the "off" form. */
  media?: MarketingMedia | false | ((f: MarketingFiles) => MarketingMedia);
  viewer?: MarketingViewer | false
  | ((f: MarketingFiles, h: ViewerHost) => MarketingViewer);
  /** Wraps the media form chosen above with one that also makes what
   * the studio cannot (`createGeneratingMedia`). Unset: no wrap, and
   * nothing is bought. */
  wrapMedia?: (inner: MarketingMedia, deps: {
    files: MarketingFiles; clock: MarketingClock;
    secrets: MarketingSecrets; capability: MarketingAdapterCapability;
  }) => MarketingMedia;
  /** The site viewer, which sees the client's own pages. Unset: the
   * browser package over this host's files. `false`: the "off" form. */
  site?: MarketingSite | false | ((f: MarketingFiles) => MarketingSite);
  /** Model session of the viewer; the signed-in client if unset. */
  viewerSession?: ModelSession;
  clock?: MarketingClock;
  /** Most runs for one client and period in one walk; 100 if unset. */
  maxRuns?: number;
  /** Most agent steps run side by side in one walk; 6 if unset. Each
   * is a model session of its own, so the limits are the machine, the
   * model client's rate limits and the cost bound; steps on one
   * document never run together. */
  parallel?: number;
  /** The intake sorter; a model's (`modelSorter(sdkAsk())`) if unset. */
  sorter?: MarketingIntakeSorter;
  /** The classifier the flagger and the intake screen are given; the
   * scripted "off" one if unset (the pilot has no other). */
  classifier?: MarketingClassifier;
  /** The release gate's model ports and piece finder; unset, an
   * action carrying Arabic is held (fails closed). */
  gate?: MarketingGateConfig;
  /** The model that sees pages that are pictures; the signed-in
   * client if unset. */
  see?: See;
  /** Limits of the intake reader, over its defaults. */
  readerLimits?: Partial<ReaderLimits>;
  /** The intake screen; made from the classifier if unset. */
  screen?: MarketingIntakeScreen;
  /** Seconds a walk holds the client; the walk renews it while it
   * runs, and a busy machine must not lose it. 60 if unset. */
  leaseSeconds?: number;
  /** What is taken for real: the platforms linked for the client, the
   * data provider, Google. Each is off unless named; the CLI fills
   * this from the decisions file. */
  sources?: PilotSources;
  /** Keeps the records, trail and files in this database instead of
   * the folder (`@payroll/marketing-host-pg`). Off by default. */
  database?: SqlRunner;
  /** The runner of `film_finish`; the finishing package's own (its
   * FFmpeg draft path for pictures) over this host's files if unset. */
  finishRunner?: FinishRunner;
  /** Only for tests: lets the folder lie inside the repository. */
  allowInsideRepository?: boolean;
};

/** The kinds of file the intake reader can read. */
const READABLE = ["pdf", "docx", "pptx", "xlsx", "txt", "md", "csv",
  "png", "jpg", "jpeg", "webp"];

/** Steps side by side when nothing says otherwise. */
export const PILOT_PARALLEL = 6;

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

/** What the tool host knows of prices: the rate of the day, from the
 * rates port. The owner sets no per-piece price here (4ml). */
function pricingOf(ports: MarketingPorts, clock: MarketingClock,
  owner?: Partial<Record<MarketingContentKind, number>>) {
  return async () => {
    const day = await clock.localDate();
    if (!day.ok) return null;
    const r = await ports.rates.rateOn(day.date);
    return r.ok ? { rate: r.rate,
      ...(owner ? { ownerPriceFils: owner } : {}) } : null;
  };
}

export type Pilot = Awaited<ReturnType<typeof build>>;

/** Opens the run folder's host and builds the services over it. */
export async function openPilot(o: PilotOptions) {
  const clock = o.clock ?? realClock();
  const r = o.database ? await openPgHost(o.database, { clock })
    : await openFileHost(hostDir(o.folder), { clock,
      ...(o.allowInsideRepository ? { allowInsideRepository: true } : {}) });
  if (!r.ok) return marketingRefuse(r.code, r.message);
  const src = await openSources(o.sources, r.host, clock);
  if (!src.ok) {
    await r.host.close();
    return marketingRefuse("invalid-input", src.message);
  }
  return marketingOk({ pilot: build(o, r.host, clock, src) });
}

type Hosted = MarketingMemoryHost & { close(): Promise<void> };

function build(o: PilotOptions, host: Hosted, clock: MarketingClock,
  src: OpenedSources) {
  const limits = o.limits ?? LIMITS;
  const base = host.ports;
  const runner: MarketingRunner = { run: (client, input) =>
    createRunner({ root: o.root, limits, clock, ids: host.ids,
      session: o.session ? o.session(input.task)
        : doorSession(sdkSession(o.claude), { estimateUsd: 0.12,
          actions: ACTIONS }),
      services: storedServices(base.store),
      sink: taskSink(o.folder, input.task.id) }).run(client, input) };
  const vh: ViewerHost = { secrets: base.secrets,
    adapter: host.capabilities.adapter };
  const pick = <T>(
    v: T | false | ((f: MarketingFiles, h: ViewerHost) => T) | undefined,
    off: T, def: () => T): T => v === false ? off : v === undefined ? def()
    : typeof v === "function"
      ? (v as (f: MarketingFiles, h: ViewerHost) => T)(base.files, vh) : v;
  const chosen = pick(o.media, base.media, () =>
    createStudioMedia({ files: base.files, clock }));
  const media = o.wrapMedia ? o.wrapMedia(chosen, { files: base.files,
    clock, secrets: base.secrets,
    capability: host.capabilities.adapter }) : chosen;
  const viewer = pick(o.viewer, base.viewer, () => createFrameViewer({
    files: base.files, clock,
      session: o.viewerSession ?? doorSession(sdkSession(o.claude),
        { estimateUsd: 0.12,
          actions: ACTIONS }),
      model: defaultViewerModel(o.root),
      sink: { event: (e: ViewerEvent) => noteViewer(o.folder, e) } }));
  const site = pick(o.site, base.site, () =>
    createSiteLook({ files: base.files }));
  const ports: MarketingPorts = { ...base, runner, media, viewer, site,
    ...(src.connector ? { connector: src.connector(base.connector) }
      : {}),
    ...(src.publicFigures ? { publicFigures: src.publicFigures } : {}) };
  const settings = MarketingOperatorSettings.parse(
    marketingFixture("operator-settings"));
  const read = async () => settings;
  const classifier = o.classifier
    ?? marketingScriptedClassifier(() => undefined);
  const flagger = marketingFlagger({ ...ports, classifier });
  const tools = withPictures(marketingToolHost(ports, flagger,
    { pricing: pricingOf(ports, clock, o.ownerPriceFils),
      finish: { runner: o.finishRunner
        ?? finishRunner({ files: ports.files }) },
      ...(src.speed ? { speed: src.speed } : {}) }), ports.files,
    o.folder);
  const cap = host.capabilities;
  const r = createIntakeReader({
    see: o.see ?? sdkSee(undefined, o.claude),
    ...(o.readerLimits ? { limits: o.readerLimits } : {}),
    sink: { file: (f) => noteRead(o.folder, f) } });
  const svc = marketingServices(ports, { settings: read, tools,
    ...(o.gate ? { gate: o.gate } : {}),
    caps: { billing: cap.billing, run: cap.run },
    orchestrator: { maxRuns: o.maxRuns ?? 100,
      leaseSeconds: o.leaseSeconds ?? 60,
      parallel: o.parallel ?? PILOT_PARALLEL },
    intake: { reader: r.reader, allowedExtensions: READABLE,
      maxBytes: r.limits.maxBytes,
      readerTimeoutMs: (r.limits.maxFileSeconds + 30) * 1000,
      sorter: o.sorter ?? modelSorter(sdkAsk(undefined, o.claude)),
      screen: o.screen ?? marketingScreenFromClassifier(classifier) } });
  return { host, ports, folder: o.folder, orchestrator: svc.orchestrator,
    /** The maps source for the field library; absent unless Google
     * is named in the decisions file. */
    mapsSource: src.mapsSource,
    /** The platforms linked for real, to be linked again each run. */
    real: src.real, tokenFor: src.tokenFor,
    intake: svc.intake, plan: svc.plan, queue: svc.queue,
    switches: svc.switches, close: () => host.close() };
}
