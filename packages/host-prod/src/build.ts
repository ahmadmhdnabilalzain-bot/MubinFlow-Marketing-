// The host, built from a configuration. One function; every part of
// the product joined here and nowhere else. A part that is switched
// off or has no secret is not made, and says so in the report.
import {
  marketingMemorySecrets, marketingRefuse, marketingOk,
  type MarketingAnswer, type MarketingClock,
  type MarketingPorts, type MarketingPublicFigures, type FinishRunner,
} from "@payroll/marketing/marketing";
import {
  connectPg, objectBlobs, openPgHost, type PgHost, type SqlRunner,
} from "@payroll/marketing-host-pg";
import { createStudioMedia } from "@payroll/marketing-media-studio";
import { buildKit, writeKit } from "@payroll/marketing-brand-kit";
import { createSiteLook } from "@payroll/marketing-site-look";
import { chooseSession } from "@payroll/marketing-queue";
import { sdkSession, type ModelSession } from "@payroll/marketing-runner";
import {
  kvBook, webhookNotifier, scriptedNotifier, type AlertBook, type Notifier,
} from "@payroll/marketing-watch";
import { buildConnectors, type Built } from "./connectors";
import { profileCheck } from "./check";
import { DEFAULT_KINDS, type HostConfig } from "./config";
import { healthPort } from "./health";
import { pgKeyValue } from "./kv";
import { ledgerService } from "./ledger";
import { migrateAll } from "./migrate";
import { partBook, type PartReport } from "./parts";
import { masterKey, pgSecrets, routedSecrets } from "./secrets";
import { buildVendors, type Vendors } from "./vendors";
import { registry } from "./registry";
import { buildEngines } from "./finishing";
import { buildQueue, kindTable, type HostQueue } from "./queue";
import { PAY, TOKEN, sealVault, type Vault } from "./vault";

/** What a caller may hand in besides the configuration: tests give
 * scripted seams, the real host gives none. */
export type HostDeps = {
  env?: Record<string, string | undefined>;
  db?: SqlRunner; clock?: MarketingClock;
  /** `false` leaves the migrations to the migrate command. */
  migrate?: boolean;
  http?: Record<string, any>;
  /** Applies a payment call-back once (the application's sign-up
   * service owns the book it applies to); without it the kind
   * `payment-callback` ends as "not connected". */
  callback?: (body: string, signature: string) =>
  Promise<{ ok: boolean }>;
  /** A finishing runner in place of the edit suite's (tests). */
  finishRunner?: FinishRunner;
  /** The agents' model session when no metered key is stored. */
  session?: ModelSession;
  /** The repository root that holds `agents/` and `skills/`. */
  root?: string; sleep?: (ms: number) => Promise<void>;
  now?: () => number;
};

export type ProdHost = Omit<PgHost, "close"> & {
  config: HostConfig; db: SqlRunner; pg: PgHost; ports: MarketingPorts;
  vault: Vault; built: Built; brandKit: { build: typeof buildKit;
    write: typeof writeKit };
  vault2?: never; vendors: Vendors; queue: HostQueue;
  alerts: { book: AlertBook; notifiers: Notifier[]; port:
    ReturnType<typeof healthPort> };
  /** Every part, on, off or not connected, and why. */
  report(): PartReport;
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
  let db: SqlRunner;
  try {
    db = await openDb(config, d, env);
    if (d.migrate !== false) {
      await migrateAll(db, { isolation: config.database.isolation });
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
  const r = await openPgHost(db, { ...(d.clock ? { clock: d.clock } : {}),
    ...(blobs ? { blobs } : {}) });
  if (!r.ok) return r;
  return marketingOk({ host: await assemble(config, d, env, db, r.host,
    (v) => { vault = v; }) });
}

async function assemble(config: HostConfig, d: HostDeps, env:
Record<string, string | undefined>, db: SqlRunner, pg: PgHost,
setVault: (v: Vault) => void): Promise<ProdHost> {
  const cap = pg.capabilities;
  const parts = partBook();
  const master = masterKey(env[config.database.secretsKeyEnv]);
  const operator = marketingMemorySecrets();
  const secrets = master ? routedSecrets(config.holder, operator,
    pgSecrets(db, master)) : operator;
  if (master) parts.on("secrets", "client tokens sealed in the database");
  else parts.notConnected("secrets", `the variable ${
    config.database.secretsKeyEnv} is not set: client tokens would stay `
    + "in one process's memory, so none is kept");
  const base = { ...pg.ports, secrets };
  const vault = await sealVault(secrets, { [TOKEN]: cap.adapter,
    [PAY]: cap.adapter }, config.holder,
  config.secrets, env, purposeOf(config));
  setVault(vault);
  const at = () => new Date().toISOString();
  const today = () => new Date(Date.now() + 4 * 3_600_000).toISOString()
    .slice(0, 10);
  const built = buildConnectors({ config, parts, vault, store: base.store,
    holder: config.holder, secrets: base.secrets, clock: base.clock,
    files: base.files, adapter: cap.adapter, app: cap.adapter,
    ledger: () => ledgerService(base.store, at).connector(),
    check: profileCheck(today), ...(d.http ? { http: d.http } : {}),
    ...(d.sleep ? { sleep: d.sleep } : {}) });
  const reg = registry(base.connector, built.on,
    (id) => parts.find(`connector:${id}`));
  const vendors = buildVendors({ config, parts, vault, ports: base,
    cap, clock: base.clock, db, ...(d.http ? { http: d.http } : {}),
    ...(built.publicFigures ? { meta: built.publicFigures } : {}) });
  const book = kvBook(pgKeyValue(db, "alerts"));
  const notifiers = notifierOf(config, vault, parts, d);
  const model = await chooseSession(vendors.metered, d.session
    ?? sdkSession());
  if (model.mode === "metered") parts.on("vendor:model", model.why);
  else if (config.vendors.model.on) {
    parts.notConnected("vendor:model", model.why);
  } else parts.off("vendor:model", model.why);
  const ports: MarketingPorts = { ...base, connector: reg.connector,
    publicFigures: vendors.publicFigures, media: vendors.media,
    site: createSiteLook({ files: base.files }) };
  buildEngines(config, parts);
  parts.on("brand-kit", "built by code from a signed identity");
  const alerts = { book, notifiers, port: healthPort(db,
    kindTable(config).bounds, { isolation: config.database.isolation }) };
  const queue = buildQueue({ config, db, ports, cap, alerts,
    session: model.session, ...(d.root ? { root: d.root } : {}),
    ids: pg.ids, now: d.now ?? (() => Date.now()), parts,
    ...(d.finishRunner ? { finishRunner: d.finishRunner } : {}),
    ...(d.callback ? { callback: d.callback } : {}) });
  await queue.init();
  parts.on("files", config.objects.kind === "s3" ? "object store"
    : "database");
  parts.on("health", "the queue's tables and the cost records");
  const { close: _c, ...rest } = pg;
  return { ...rest, ports, config, db, pg, vault, built, vendors, queue,
    brandKit: { build: buildKit, write: writeKit },
    alerts, report: () => parts.report(at()), close: async () => {
      await pg.close(); if (!d.db) await db.close();
    } } as ProdHost;
}

export { DEFAULT_KINDS };
export type { MarketingPublicFigures };
