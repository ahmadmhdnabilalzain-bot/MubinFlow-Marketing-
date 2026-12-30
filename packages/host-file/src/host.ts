// A whole host over a folder: the Store, Files and Audit are the file
// forms; every other port is the in-memory form, as in the memory host.
// The Secrets port stays in memory on purpose: no secret is written.
import { join } from "node:path";
import {
  marketingDemoConnector, marketingDemoPayments, marketingDemoRates,
  marketingFinanceOff, marketingMediaOff, marketingMemoryHost,
  marketingMemoryIdentity, marketingMemorySecrets,
  marketingOk, marketingPeopleOff, marketingPublicOff,
  marketingRefuse, marketingScriptedRunner, marketingSiteOff,
  marketingTestClock, marketingViewerOff,
  type MarketingAnswer, type MarketingClock, type MarketingHostHands,
  type MarketingHostOptions, type MarketingMemoryHost, type MarketingNotify,
  type MarketingOrderYes, type MarketingPorts,
} from "@payroll/marketing/marketing";
import { openFileAudit, type FileAudit } from "./audit";
import { openFileFiles } from "./files";
import { takeFolder, type FolderCode } from "./folder";
import { openFileIds } from "./ids";
import { openFileNotify } from "./notify";
import { openFileStore } from "./store";

/** What a caller may choose. */
export type FileHostOptions = MarketingHostOptions & {
  /** The clock; the hand-set test clock if none. */
  clock?: MarketingClock;
  /** Lets a test put the folder inside the repository. */
  allowInsideRepository?: boolean;
  /** The folder holds one order given as a file: the yes to its brief,
   * read at each write that newly cites one. */
  orderYes?: () => MarketingOrderYes | null;
};

/** A host over a folder. Same shape as the in-memory host. */
export type FileHost = MarketingMemoryHost & {
  /** The folder, as resolved. */
  folder: string;
  /** Files whose last, half-written line was cut off on opening. */
  recovered: string[];
  /** Syncs and lets go of the folder; the next host may open it. */
  close(): Promise<void>;
};

const handsOff = () => {
  throw new Error("this host has a clock that is not set by hand");
};

/** Opens the host kept in `folder`, making it if it is new. A run that
 * stopped anywhere carries on from the same folder. */
export async function openFileHost(folder: string,
  options: FileHostOptions = {}): Promise<MarketingAnswer<
  { host: FileHost }, FolderCode>> {
  const took = await takeFolder(folder, options.allowInsideRepository
    === true);
  if (!took.ok) return took;
  const { held } = took;
  const fail = async (message: string) => {
    await held.release();
    return marketingRefuse("damaged" as const, message);
  };
  const hand = marketingTestClock(options.start);
  const clock = options.clock ?? hand.port;
  const { capabilities } = marketingMemoryHost();
  const ids = await openFileIds(join(held.path, "ids.jsonl"));
  if (!ids.ok) return fail(ids.message);
  const store = await openFileStore({ dir: join(held.path, "store"), clock,
    caps: capabilities,
    ...(options.orderYes ? { orderYes: options.orderYes } : {}),
    ...(options.transactionMs === undefined ? {}
      : { transactionMs: options.transactionMs }) });
  if (!store.ok) { ids.ids.close(); return fail(store.message); }
  const audit = await openFileAudit(join(held.path, "audit"));
  if (!audit.ok) {
    ids.ids.close(); await store.store.close();
    return fail(audit.message);
  }
  const notify = await openFileNotify(join(held.path, "inbox"), clock,
    ids.ids.next);
  if (!notify.ok) {
    ids.ids.close(); await store.store.close(); await audit.audit.close();
    return fail(notify.message);
  }
  const host = build(held.path, options, clock, hand, capabilities,
    ids.ids.next, store.store.port, audit.audit, notify.notify.port);
  return marketingOk({ host: { ...host, folder: held.path,
    recovered: [...store.store.torn, ...audit.audit.torn,
      ...notify.notify.torn],
    close: async () => {
      await store.store.close(); await audit.audit.close();
      await notify.notify.close();
      ids.ids.close(); await held.release();
    } } });
}

function build(path: string, options: FileHostOptions,
  clock: MarketingClock, hand: ReturnType<typeof marketingTestClock>,
  capabilities: MarketingMemoryHost["capabilities"], ids: () => string,
  store: MarketingPorts["store"],
  audit: FileAudit, notify: MarketingNotify): MarketingMemoryHost {
  const secrets = marketingMemorySecrets();
  const scriptFor = options.scriptFor ?? (() => undefined);
  const identity = marketingMemoryIdentity(ids);
  const payments = marketingDemoPayments(clock);
  const connector = marketingDemoConnector({ store, secrets, clock, ids,
    adapter: capabilities.adapter,
    ...(options.callbackMaxAgeSeconds === undefined ? {}
      : { callbackMaxAgeSeconds: options.callbackMaxAgeSeconds }) });
  const ports: MarketingPorts = {
    store, secrets, clock, rates: marketingDemoRates(),
    identity: identity.port, audit: audit.port,
    files: openFileFiles(join(path, "files"), clock),
    notify, payments: payments.port,
    finance: marketingFinanceOff(), people: marketingPeopleOff(),
    runner: marketingScriptedRunner({ clock, ids, scriptFor }),
    connector: connector.port, media: marketingMediaOff(),
    viewer: marketingViewerOff(), site: marketingSiteOff(),
    publicFigures: marketingPublicOff(),
  };
  const clockHands: MarketingHostHands["clock"] = options.clock
    ? { set: handsOff, advance: handsOff, peek: handsOff } : hand.test;
  return { ports, capabilities, ids, test: { clock: clockHands,
    audit: audit.test, identity: identity.test, payments: payments.test,
    connector: connector.test } };
}
