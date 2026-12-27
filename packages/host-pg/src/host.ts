// A whole host over PostgreSQL: the Store, Files and Audit are the
// database forms; every other port is the in-memory form, as in the
// host on disk. The Secrets port stays in memory on purpose: no secret
// is written anywhere.
import {
  marketingDemoConnector, marketingDemoPayments, marketingDemoRates,
  marketingFinanceOff, marketingMediaOff, marketingMemoryHost,
  marketingMemoryIdentity, marketingMemoryNotify, marketingMemorySecrets,
  type MarketingNotify,
  marketingOk, marketingPeopleOff, marketingPublicOff, marketingRefuse,
  marketingScriptedRunner,
  marketingSiteOff, marketingTestClock, marketingViewerOff,
  type MarketingAnswer, type MarketingClock, type MarketingHostHands,
  type MarketingHostOptions, type MarketingMemoryHost, type MarketingPorts,
  type MarketingSessionStore,
} from "@payroll/marketing/marketing";
import { pgAudit } from "./audit";
import type { BlobStore } from "./blobs";
import { dbBlobs } from "./blobs-db";
import { pgFiles } from "./files";
import { pgIds } from "./ids";
import { migrate } from "./migrate";
import type { SqlRunner } from "./sql";
import { pgStore } from "./store";

/** What a caller may choose. */
export type PgHostOptions = MarketingHostOptions & {
  /** The inboxes; the memory form, for tests only, when not given. */
  notify?: (clock: MarketingClock, ids: () => string) => MarketingNotify;
  /** The clock; the hand-set test clock if none. */
  clock?: MarketingClock;
  /** Where the bytes of files are kept; the database if none. */
  blobs?: BlobStore;
  /** Where sessions are kept so every process sees them; memory if
   * none. */
  sessions?: MarketingSessionStore;
};

/** A host over a database. Same shape as the in-memory host. */
export type PgHost = MarketingMemoryHost & {
  /** The schema files this opening applied (none if all were). */
  migrated: string[];
  /** Ends the host. The runner it was given stays open: whoever
   * opened it closes it. */
  close(): Promise<void>;
};

const handsOff = () => {
  throw new Error("this host has a clock that is not set by hand");
};
const untouchable = () => {
  throw new Error("the trail is in the database: tamper there, in a test");
};

/** Opens the host kept in `db`, applying the schema if it is new. A
 * run that stopped anywhere carries on from the same database. */
export async function openPgHost(db: SqlRunner, options: PgHostOptions = {}):
Promise<MarketingAnswer<{ host: PgHost }, "unusable">> {
  // an inbox in one process's memory reaches no page and dies with it
  if (!options.notify && process.env["NODE_ENV"] === "production") {
    return marketingRefuse("unusable",
      "a production host needs a stored inbox: none was given");
  }
  const hand = marketingTestClock(options.start);
  const clock = options.clock ?? hand.port;
  let migrated: string[], ids: () => string;
  try {
    migrated = await migrate(db, () => new Date().toISOString());
    ids = await pgIds(db);
  } catch (e) {
    return marketingRefuse("unusable",
      `the database could not be prepared: ${(e as Error).message}`);
  }
  const { capabilities } = marketingMemoryHost();
  const store = pgStore(db, { clock, ...(options.transactionMs === undefined
    ? {} : { transactionMs: options.transactionMs }) });
  const host = build(options, clock, hand, capabilities, ids, {
    store, audit: pgAudit(db), files: pgFiles(db,
      options.blobs ?? dbBlobs(db), clock) });
  return marketingOk({ host: { ...host, migrated,
    close: async () => undefined } });
}

type Own = Pick<MarketingPorts, "store" | "audit" | "files">;

function build(options: PgHostOptions, clock: MarketingClock,
  hand: ReturnType<typeof marketingTestClock>,
  capabilities: MarketingMemoryHost["capabilities"], ids: () => string,
  own: Own): MarketingMemoryHost {
  const secrets = marketingMemorySecrets();
  const scriptFor = options.scriptFor ?? (() => undefined);
  const identity = marketingMemoryIdentity(ids,
    options.sessions ? { store: options.sessions } : {});
  const payments = marketingDemoPayments(clock);
  const connector = marketingDemoConnector({ store: own.store, secrets,
    clock, ids, adapter: capabilities.adapter,
    ...(options.callbackMaxAgeSeconds === undefined ? {}
      : { callbackMaxAgeSeconds: options.callbackMaxAgeSeconds }) });
  const ports: MarketingPorts = {
    ...own, secrets, clock, rates: marketingDemoRates(),
    identity: identity.port,
    notify: (options.notify ?? marketingMemoryNotify)(clock, ids),
    payments: payments.port,
    finance: marketingFinanceOff(), people: marketingPeopleOff(),
    runner: marketingScriptedRunner({ clock, ids, scriptFor }),
    connector: connector.port, media: marketingMediaOff(),
    viewer: marketingViewerOff(), site: marketingSiteOff(),
    publicFigures: marketingPublicOff(),
  };
  const clockHands: MarketingHostHands["clock"] = options.clock
    ? { set: handsOff, advance: handsOff, peek: handsOff } : hand.test;
  return { ports, capabilities, ids, test: { clock: clockHands,
    audit: { tamper: untouchable }, identity: identity.test,
    payments: payments.test, connector: connector.test } };
}
