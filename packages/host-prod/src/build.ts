// The host, built from a configuration. One function; every part of
// the product joined here and nowhere else. A part that is switched
// off or has no secret is not made, and says so in the report.
import { marketingPointedStore } from "@payroll/marketing/marketing";
import { joinPointsSeat } from "./points-seat";
import { marketingUseUnreadRows } from "@payroll/marketing/marketing";
import { unreadRows } from "./unread-rows";
import { openShared, sharedFiles } from "./shared-file";
import {
  marketingMemorySecrets, marketingRefuse, marketingOk,
  type MarketingAnswer, type MarketingClock,
  type MarketingPorts, type MarketingPublicFigures,
} from "@payroll/marketing/marketing";
import {
  connectPg, objectBlobs, openPgHost, type PgHost, type SqlRunner,
} from "@payroll/marketing-host-pg";
import { pgSessionStore } from "./sessions";
import { createStudioMedia } from "@payroll/marketing-media-studio";
import { buildKitFull, writeKit } from "@payroll/marketing-brand-kit";
import { createSiteLook } from "@payroll/marketing-site-look";
import { marketingPgTries } from "@payroll/marketing-host-pg/try-counter";
import { chooseSession, folderKeep, pgBatchKeep }
  from "@payroll/marketing-queue";
import {
  doorSession, sdkSession, type ModelSession,
  newStats, runnerMailReader, runnerIntakeLooker,
} from "@payroll/marketing-runner";
import {
  kvBook, webhookNotifier, scriptedNotifier, type AlertBook, type Notifier,
} from "@payroll/marketing-watch";
import {
  marketingUseMailReader, type MarketingMailReader,
} from "@payroll/marketing-worker-service";
import { buildConnectors, type Built } from "./connectors";
import { wireGoogleAds } from "./google-ads-doors";
import { profileCheck } from "./check";
import { DEFAULT_KINDS, type HostConfig } from "./config";
import { healthPort } from "./health";
import { pgKeyValue, pgRecords } from "./kv";
import { operatorService, type OperatorService } from "./operator";
import { ledgerService } from "./ledger";
import { migrateAll } from "./migrate";
import { partBook, type PartReport, type PartState } from "./parts";
import {
  resyncPlatform, withCapabilities, type LimitOf,
} from "./capabilities";
import { hostClock, type HostClock } from "./clock";
import { openClient } from "./open-client";
import { filmPart } from "./film-part";
import { workspacePart } from "./workspace-part";
import { parseWorkspaceConfig } from "./workspace-config";
import { toolParts } from "./tool-parts";
import { storePeople } from "./people";
import { masterKey, pgSecrets, routedSecrets } from "./secrets";
import { buildVendors, type Vendors } from "./vendors";
import { registry } from "./registry";
import { siteOf, type SiteWiring } from "./site";
import { buildEngines, type Finishing, type FinishingDeps }
  from "./finishing";
import { buildQueue, kindTable, type HostQueue } from "./queue";
import { studyStep } from "./study-record";
import { PAY, TOKEN, sealVault, type Vault } from "./vault";


/** What a caller may hand in besides the configuration: tests give
 * scripted seams, the real host gives none. */
export type HostDeps = {
  env?: Record<string, string | undefined>;
  db?: SqlRunner;
  /** `false` leaves the migrations to the migrate command. */
  migrate?: boolean;
  http?: Record<string, any>;
  /** For a test only: the first-shot gate's state and brief. The real
   * host gives none, so it reads `org/gate.json` (closed). */
  shotDeps?: import("./first-shot").HostShotExtras["deps"];
  /** Applies a payment call-back once (the application's sign-up
   * service owns the book it applies to); without it the kind
   * `payment-callback` ends as "not connected". */
  callback?: (body: string, signature: string) =>
  Promise<{ ok: boolean }>;
  /** The agents' model session when no metered key is stored. */
  session?: ModelSession;
  /** For a test only: stands in for the model that reads a mail which
   * states a sum (5ca). The real host gives none. */
  mailReader?: MarketingMailReader;
  /** Seams for the finishing engines (a Resolve session, a Python). */
  finishing?: FinishingDeps;
  /** The repository root that holds `agents/` and `skills/`. */
  root?: string; sleep?: (ms: number) => Promise<void>;
  /** The one clock of the host, in milliseconds (the machine's if
   * unset): every part takes its time from it and from nothing else. */
  now?: () => number;
  /** For a test only: the launch lock's file (4cg). The real host gives
   * none, so it reads `org/gate.json`. */
  site?: import("./owner-site").OwnerSiteFile;
  /** The ports that read a client's Instagram page and make the
   * report (the host's own reader behind `igStudyPorts`); without
   * them the order's study step ends as "not connected". */
  study?: import("./study-order").StudyPorts<any, any>;
};

export type ProdHost = Omit<PgHost, "close"> & {
  config: HostConfig; db: SqlRunner; pg: PgHost; ports: MarketingPorts;
  vault: Vault; built: Built; finishing: Finishing;
  operator: OperatorService;
  openShared(token: string): { client: string; ref: string } | undefined;
  /** Counts tries for the doors that have a limit (support). */
  tries: ReturnType<typeof marketingPgTries>;
  /** What site set-up is given: the deploy options, the purposes. */
  site: SiteWiring;
  /** The host's one clock. */
  time: HostClock;
  /** A test's launch lock; unset on the real host. */
  launch?: import("./owner-site").OwnerSiteFile;
  /** The sign-up service gives the applier of payment call-backs. */
  useCallback(fn: (body: string, signature: string) =>
    Promise<{ ok: boolean }>): void;
  /** The order runner (LEDGER 4rp): takes a paid website order forward
   * at once; the kind `website-order-start` calls it. */
  useStartOrder(fn: (client: string, order: string) =>
    Promise<{ ok: boolean; message?: string }>): void;
  /** Opens a client for the walk; sign-up's completion calls it. */
  openClient(client: string, by: unknown): ReturnType<typeof openClient>;
  brandKit: { build: typeof buildKitFull;
    write: typeof writeKit };
  vault2?: never; vendors: Vendors; queue: HostQueue;
  /** The model session the agents and the release gate read with. */
  session: ModelSession;
  alerts: { book: AlertBook; notifiers: Notifier[]; port:
    ReturnType<typeof healthPort> };
  /** Every part, on, off or not connected, and why. */
  report(): PartReport;
  /** Sets one part of the report after the host is built (what the
   * runner's wiring finds out: a folder unset, mail with no provider). */
  setPart(id: string, state: PartState, note: string): void;
  close(): Promise<void>;
};

const purposeOf = (c: HostConfig) => {
  const pay = new Set([c.vendors.stripe.keySecret,
    c.vendors.stripe.webhookSecret]);
  return (n: string) => pay.has(n) ? PAY : TOKEN;
};

async function openDb(c: HostConfig, d: HostDeps, env:
Record<string, string | undefined>) {
  if (d.db) return d.db;
  const url = env[c.database.urlEnv];
  if (!url) throw new Error(`the variable ${c.database.urlEnv} is not set`);
  return connectPg(url, { max: c.database.poolMax });
}

function notifierOf(c: HostConfig, vault: Vault, parts:
ReturnType<typeof partBook>, d: HostDeps): Notifier[] {
  const n = c.notifier;
  if (n.kind === "off") { parts.off("notifier"); return []; }
  if (n.kind === "scripted") {
    parts.on("notifier", "scripted: nothing leaves");
    return [scriptedNotifier()];
  }
  if (!vault.has(n.urlSecret)) {
    parts.notConnected("notifier", `the secret "${n.urlSecret}" is not `
      + "stored"); return [];
  }
  parts.on("notifier", "webhook");
  return [webhookNotifier({ secrets: (name) => vault.open(name),
    http: d.http?.notifier ?? (async (r) => {
      const x = await fetch(r.url, { method: r.method, headers: r.headers,
        body: r.body, signal: r.signal, redirect: "error" });
      return { status: x.status };
    }), urlName: n.urlSecret, ...(n.keySecret ? { keyName: n.keySecret }
      : {}) })];
}

/** Builds the host. Refuses `unusable` when the database cannot be
 * opened or prepared; every other part answers for itself. */
export async function buildHost(config: HostConfig, d: HostDeps = {}):
Promise<MarketingAnswer<{ host: ProdHost }, "unusable">> {
  const env = d.env ?? process.env;
  const time = hostClock(d.now);
  let db: SqlRunner;
  try {
    db = await openDb(config, d, env);
    if (d.migrate !== false) {
      await migrateAll(db, { isolation: config.database.isolation,
        at: time.iso });
    }
  } catch (e) {
    return marketingRefuse("unusable",
      `the database could not be prepared: ${(e as Error).message}`);
  }
  let vault!: Vault;
  const s3 = config.objects.kind === "s3" ? config.objects : null;
  const blobs = s3 ? objectBlobs({ endpoint: s3.endpoint, region:
    s3.region, bucket: s3.bucket, ...(d.http?.s3 ? { http: d.http.s3 }
      : {}), keys: async () => {
      const id = await vault.open(s3.keyIdSecret);
      const secret = await vault.open(s3.secretKeySecret);
      return id && secret ? { keys: { accessKeyId: id,
        secretAccessKey: secret } } : { missing: id ? s3.secretKeySecret
        : s3.keyIdSecret };
    } }) : undefined;
  const r = await openPgHost(db, { clock: time.port,
    sessions: pgSessionStore(db), ...(blobs ? { blobs } : {}) });
  if (!r.ok) return r;
  const limit = { fn: (async () => undefined) as LimitOf };
  const ctx = { ...d, time, limit };
  return marketingOk({ host: await assemble(config, ctx, env, db, r.host,
    (v) => { vault = v; }) });
}

type Env = Record<string, string | undefined>;
type Parts = ReturnType<typeof partBook>;
/** What a caller gave, with the host's one clock. */
type Ctx = HostDeps & { time: HostClock;
  /** The operator's limit reader, set once the operator exists. */
  limit: { fn: LimitOf } };

/** The Secrets port: the operator's keys in memory, clients' tokens in
 * the database when the master key is there. */
function secretsOf(c: HostConfig, db: SqlRunner, env: Env, parts: Parts,
  now: () => string) {
  const master = masterKey(env[c.database.secretsKeyEnv]);
  const keys = marketingMemorySecrets();
  if (master) parts.on("secrets", "client tokens sealed in the database");
  else parts.notConnected("secrets", `the variable ${
    c.database.secretsKeyEnv} is not set: client tokens would stay `
    + "in one process's memory, so none is kept");
  return master ? routedSecrets(c.holder, keys, pgSecrets(db, master, now))
    : keys;
}

/** The connectors and the vendors that stand behind the ports. */
async function parties(c: HostConfig, d: Ctx, db: SqlRunner,
  pg: PgHost, base: MarketingPorts, vault: Vault, parts: Parts) {
  const built = buildConnectors({ config: c, parts, vault, holder: c.holder,
    store: base.store, secrets: base.secrets, clock: base.clock,
    files: base.files, adapter: pg.capabilities.adapter,
    app: pg.capabilities.adapter, check: profileCheck(d.time.day),
    limitOf: (p) => d.limit.fn(p),
    ledger: () => ledgerService(base.store, d.time.iso).connector(),
    ...(d.http ? { http: d.http } : {}),
    ...(d.sleep ? { sleep: d.sleep } : {}) });
  const vendors = buildVendors({ config: c, parts, vault, ports: base,
    prices: await operatorService(base, db, d.time.iso).prices(), db,
    cap: pg.capabilities, clock: base.clock, time: d.time,
    ...(d.http ? { http: d.http } : {}),
    ...(d.shotDeps ? { shotDeps: d.shotDeps } : {}),
    ...(built.publicFigures ? { meta: built.publicFigures } : {}) });
  return { built, vendors };
}

/** The agents' model: metered when its key is stored. */
async function modelOf(c: HostConfig, d: HostDeps, vendors: Vendors,
  parts: Parts, db: SqlRunner) {
  // a sent batch's id is kept in the database, over a restart
  vendors.metered.batch = { ...vendors.metered.batch,
    keep: pgBatchKeep(db) };
  // a run's answers are kept on the jobs volume until its end is
  // written: the volume the configuration names, else the deployed one
  const volume = c.jobs?.root ?? (d.env ?? process.env)["MF_JOBS_ROOT"];
  if (volume) vendors.metered.answers = folderKeep(volume);
  else console.warn("[model] no jobs folder is named: a run that dies "
    + "would be asked again");
  const m = await chooseSession(vendors.metered, d.session
    ?? doorSession(sdkSession(), { estimateUsd: 0.12 }));
  if (m.mode === "metered") parts.on("vendor:model", m.why);
  else if (c.vendors.model.on) parts.notConnected("vendor:model", m.why);
  else parts.off("vendor:model", m.why);
  return m;
}

async function assemble(config: HostConfig, d: Ctx, env: Env,
  db: SqlRunner, pg: PgHost, setVault: (v: Vault) => void):
Promise<ProdHost> {
  const parts = partBook(), cap = pg.capabilities;
  const share = { master: masterKey(env[config.database.secretsKeyEnv]),
    nowMs: d.time.ms, ...(config.app ? { origin: config.app.origin } : {}) };
  // every talk this host files is held to its points, its author asked
  joinPointsSeat(env, pg.ports.store);
  const base = { ...pg.ports,
    store: marketingPointedStore(pg.ports.store),
    secrets: secretsOf(config, db, env, parts,
    d.time.iso), files: sharedFiles(pg.ports.files, share) };
  const vault = await sealVault(base.secrets, { [TOKEN]: cap.adapter,
    [PAY]: cap.adapter }, config.holder, config.secrets, env,
  purposeOf(config));
  setVault(vault);
  const { built, vendors } = await parties(config, d, db, pg, base, vault,
    parts);
  const reg = registry(base.connector, built.on,
    (id) => parts.find(`connector:${id}`));
  const ports: MarketingPorts = { ...base, connector: withCapabilities(
    reg.connector, base.store, (p) => d.limit.fn(p)),
    publicFigures: vendors.publicFigures, media: vendors.media,
    site: createSiteLook({ files: base.files }) };
  const inner = await core(config, d, db, pg, ports, vault, parts,
    vendors);
  const { close: _c, ...rest } = pg;
  const host = { ...rest, ports, config, db, pg, vault, built, vendors,
    /** The file a shared address names, or nothing. */
    openShared: (token: string) => openShared(share, token),
    tries: marketingPgTries(db),
    time: d.time,
    ...(d.site ? { launch: d.site } : {}),
    ...inner, report: () => parts.report(d.time.iso()),
    setPart: (id: string, state: PartState, note: string) =>
      parts.set(id, state, note), close: async () => {
      await pg.close(); if (!d.db) await db.close();
    } } as ProdHost;
  host.openClient = (client, by) => openClient(host, client, by);
  wireGoogleAds(host);
  return host;
}

/** What one short read is expected to take; a longer one goes on. */
export const READ_EXPECTED = { maxTurns: 4, maxSeconds: 120,
  maxCostMicros: 150_000 };

/** The finishing engines, the operator, the alerts and the queue. */
async function core(config: HostConfig, d: Ctx, db: SqlRunner,
  pg: PgHost, ports: MarketingPorts, vault: Vault, parts: Parts,
  vendors: Vendors) {
  const cb: { fn?: (b: string, s: string) => Promise<{ ok: boolean }> } =
    { ...(d.callback ? { fn: d.callback } : {}) };
  const so: { fn?: (c: string, o: string) =>
    Promise<{ ok: boolean; message?: string }> } = {};
  const model = await modelOf(config, d, vendors, parts, db);
  // a mail that states a sum is read before it is queued (5ca)
  marketingUseUnreadRows(unreadRows(pgRecords(db, d.time.iso), d.time.iso));
  marketingUseMailReader(d.mailReader ?? runnerMailReader({
    root: d.root ?? "", session: model.session,
    limits: READ_EXPECTED },
  newStats()));
  const finishing = buildEngines(config, parts, d.finishing);
  parts.on("brand-kit", "built by code from a signed identity");
  const alerts = { book: kvBook(pgKeyValue(db, "alerts", d.time.iso)),
    notifiers: notifierOf(config, vault, parts, d),
    port: healthPort(db, kindTable(config).bounds,
      { isolation: config.database.isolation, now: d.time.ms,
      fallbackMicros: config.queue.dailyBudgetMicros }) };
  const operator = operatorService(ports, db, d.time.iso);
  d.limit.fn = async (p) => operator.platformLimitOf(p);
  const setLimit = operator.platformLimit;
  operator.platformLimit = async (who, platform, q) => {
    const r = await setLimit(who, platform, q);
    if (r.ok) await resyncPlatform(ports.connector, ports.store, platform,
      d.limit.fn);
    return r;
  };
  await operator.seed({ userId: "u-host", name: "Host", role: "operator" });
  await operator.seedTables();
  const site = await siteOf({ config, parts, vault, ports,
    adapter: pg.capabilities.adapter, http: d.http?.site,
    sftp: d.http?.sftp });
  ports.people = storePeople(ports.store);
  const ws = workspacePart(config.workspace
    ?? parseWorkspaceConfig(undefined),
  { ...(d.root ? { root: d.root } : {}) });
  const film = filmPart({ config, vault, parts, workspace: ws,
    ...(d.http?.media ? { http: d.http.media } : {}) });
  if (film) ports.film = film;
  const kept = vendors.metered.answers;
  const queue = buildQueue({ config, db, ports, cap: pg.capabilities,
    ...(kept ? { answers: kept } : {}),
    tools: { ...toolParts(d, ports, vendors),
      // every picture is looked at before any use of it
      looker: runnerIntakeLooker({ root: d.root ?? "",
        session: model.session, limits: { maxTurns: 4, maxSeconds: 120,
          maxCostMicros: 150_000 } }, newStats()),
      ...(ws ? { workspace: ws.host } : {}) },
    alerts, settings: operator.read, session: model.session,
    ...(d.root ? { root: d.root } : {}), ids: pg.ids, parts,
    now: d.time.ms, time: d.time,
    ...(d.study ? { study: studyStep(pgRecords(db, d.time.iso), d.study,
      d.time.iso) } : {}),
    startOrder: (c, o) => so.fn ? so.fn(c, o) : Promise.resolve({
      ok: true, message: "no order runner is joined: the next tick "
        + "takes the order" }),
    callback: (b, s) => cb.fn ? cb.fn(b, s) : Promise.resolve({
      ok: false, message: "no sign-up service applies call-backs" }) });
  await queue.init();
  if (ws) await ws.start();
  ports.runner = queue.runner;
  parts.on("files", config.objects.kind === "s3" ? "object store"
    : "database");
  parts.on("health", "the queue's tables and the cost records");
  return { finishing, operator, alerts, queue, site,
    session: model.session,
    useCallback: (fn: NonNullable<typeof cb.fn>) => { cb.fn = fn; },
    useStartOrder: (fn: NonNullable<typeof so.fn>) => { so.fn = fn; },
    brandKit: { build: buildKitFull, write: writeKit } };
}

export { DEFAULT_KINDS };
export type { MarketingPublicFigures };
