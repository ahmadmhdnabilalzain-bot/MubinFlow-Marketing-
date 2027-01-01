// The Store over a folder. The decisions are the in-memory Store's:
// every write goes to it first, and a write that succeeded is added to
// the client's journal and synced before the caller is answered. A
// journal is the records of writes, one line each (a transaction is one
// line, so it is kept whole or not at all). Opening plays them again.
import { AsyncLocalStorage } from "node:async_hooks";
import { mkdir, readdir } from "node:fs/promises";
import {
  marketingMemoryStore, marketingOk, marketingRefuse, marketingRowsKept,
  type MarketingAnswer, type MarketingClock, type MarketingStore,
  type MarketingStoreOps, type MarketingOrderYes,
} from "@payroll/marketing/marketing";
import { sortedKeys } from "./canon";
import { EMPTY, openJournal, type Journal } from "./journal";
import { PART_BYTES, journalFiles, loadJournal, partPath } from "./parts";
import {
  LEASES, PLAIN, capKind, play, type Op, type ReplayCaps,
} from "./store-ops";

/** What the file Store needs. */
export type FileStoreDeps = {
  /** The folder's `store` directory. */
  dir: string; clock: MarketingClock; caps: ReplayCaps;
  transactionMs?: number;
  /** The most bytes a journal part holds. */
  partBytes?: number;
  /** For an order given as a file: the yes to its brief, or null. */
  orderYes?: () => MarketingOrderYes | null;
};

/** An open file Store. */
export type FileStore = {
  port: MarketingStore; close(): Promise<void>;
  /** Journals whose last, half-written line was cut off on opening. */
  torn: string[];
};

const INVOICES = "_invoices";
const isPlain = (n: string) => (PLAIN as readonly string[]).includes(n);

/** Opens (or makes) the Store in a folder and plays its journals. */
export async function openFileStore(deps: FileStoreDeps): Promise<
MarketingAnswer<{ store: FileStore }, "damaged">> {
  const pin = new AsyncLocalStorage<string>();
  const clock: MarketingClock = { localDate: () => deps.clock.localDate(),
    now: async () => {
      const at = pin.getStore();
      return at === undefined ? deps.clock.now()
        : marketingOk({ instant: at });
    } };
  let loading = true;
  const mem = marketingMemoryStore({ clock, replaying: () => loading,
    ...(deps.orderYes ? { orderYes: deps.orderYes } : {}),
    ...(deps.transactionMs === undefined ? {}
      : { transactionMs: deps.transactionMs }) });
  const pinned = <T>(at: string | undefined, fn: () => Promise<T>) =>
    at === undefined ? fn() : pin.run(at, fn);
  await mkdir(deps.dir, { recursive: true });
  const journals = new Map<string, Journal>();
  const torn: string[] = [];
  const limit = deps.partBytes ?? PART_BYTES;
  for (const [key, parts] of journalFiles(await readdir(deps.dir))) {
    const r = await loadJournal(deps.dir, key, parts, limit);
    if (!r.ok) return marketingRefuse("damaged", r.message);
    for (const l of r.lines) {
      for (const o of l.body.ops as Op[]) {
        const a = await play(mem, deps.caps, pinned, key, o);
        if (!a.ok) return marketingRefuse("damaged", `${l.path} line `
          + `${l.line}: does not play again (${a.message ?? a.code})`);
      }
    }
    if (r.torn) torn.push(r.torn);
    journals.set(key, await openJournal(partPath(deps.dir, key), r.end,
      limit));
  }
  loading = false;
  return marketingOk({ store: wrap(deps, mem, pinned, pin, journals,
    torn) });
}

function wrap(
  deps: FileStoreDeps, mem: MarketingStore,
  pinned: <T>(at: string | undefined, fn: () => Promise<T>) => Promise<T>,
  pin: AsyncLocalStorage<string>, journals: Map<string, Journal>,
  torn: string[],
): FileStore {
  const inTx = new AsyncLocalStorage<true>();
  const tails = new Map<string, Promise<unknown>>();
  let dead: string | null = null;
  const serial = <T>(key: unknown, fn: () => Promise<T>): Promise<T> => {
    if (inTx.getStore()) return fn();
    const k = typeof key === "string" ? key : "";
    const run = (tails.get(k) ?? Promise.resolve()).then(fn, fn);
    tails.set(k, run.catch(() => undefined));
    return run;
  };
  const keep = async (key: string, ops: Op[]) => {
    let j = journals.get(key);
    if (!j) {
      j = await openJournal(partPath(deps.dir, key), EMPTY,
        deps.partBytes ?? PART_BYTES);
      journals.set(key, j);
    }
    try { await j.append({ ops: sortedKeys(ops) }); } catch (e) {
      dead = `the disk refused a write: ${(e as Error).message}`;
      throw e;
    }
  };
  const gone = () => marketingRefuse("transaction-failed",
    `the store stopped: ${dead}`);
  const done = async (key: string, ops: Op[], r: { ok: boolean }) => {
    if (r.ok && ops.length > 0) {
      try { await keep(key, ops); } catch { return gone(); }
    }
    return r;
  };
  const port = { ...mem } as Record<string, unknown>;
  for (const name of Object.keys(mem)) {
    const fn = (mem as unknown as Record<string, (...a: unknown[]) =>
      Promise<{ ok: boolean }>>)[name]!;
    if (isPlain(name)) {
      port[name] = (client: string, ...args: unknown[]) =>
        serial(client, async () => dead ? gone()
          : done(client, [{ op: name, args }],
            await fn(client, ...args)));
    } else if ((LEASES as readonly string[]).includes(name)) {
      port[name] = (cap: unknown, client: string, input: unknown) =>
        serial(client, async () => leased(name, cap, client, input));
    } else if (name === "issueInvoiceNumber") {
      port[name] = (cap: unknown, input: unknown) =>
        serial(INVOICES, async () => invoiced(cap, input));
    } else if (name !== "transaction") {
      port[name] = (...a: unknown[]) => dead ? gone() : fn(...a);
    }
  }
  async function leased(name: string, cap: unknown, client: string,
    input: unknown) {
    const kind = capKind(deps.caps, cap), now = await deps.clock.now();
    if (dead) return gone();
    const at = now.ok ? now.instant : undefined;
    const r = await pinned(at, () => (mem as never as Record<string,
      (...a: unknown[]) => Promise<{ ok: boolean }>>)[name]!(
      cap, client, input));
    return done(client, kind && at ? [{ op: name, args: [input], at,
      cap: kind }] : [], r);
  }
  async function invoiced(cap: unknown, input: unknown) {
    const now = await deps.clock.now();
    if (dead) return gone();
    const at = now.ok ? now.instant : undefined;
    const r = await pinned(at, () => mem.issueInvoiceNumber(
      cap as never, input as never));
    const made = r.ok && (r as { created?: boolean }).created === true;
    return done(INVOICES, made && at ? [{ op: "issueInvoiceNumber",
      args: [input], at }] : [], r);
  }
  // outside the queue: a question a refused step raised is filed here
  port.transaction = (client: string, step: Parameters<
    MarketingStore["transaction"]>[1]) => marketingRowsKept(
    () => port as unknown as MarketingStore, () => serial(client,
      async () => {
        if (dead) return gone();
        const ops: Op[] = [];
        const r = await mem.transaction(client, (tx) => inTx.run(true,
          () => step(recording(tx, ops))));
        return done(client, ops, r);
      }));
  return { port: port as unknown as MarketingStore, torn,
    close: async () => {
      await Promise.all([...tails.values()]);
      for (const j of journals.values()) await j.close();
      void pin;
    } };
}

/** A transaction's handle that notes each write that succeeded. */
function recording(tx: MarketingStoreOps, ops: Op[]): MarketingStoreOps {
  const out = { ...tx } as Record<string, unknown>;
  for (const name of PLAIN) {
    const fn = (tx as unknown as Record<string, (...a: unknown[]) =>
      Promise<{ ok: boolean }>>)[name]!;
    out[name] = async (client: string, ...args: unknown[]) => {
      const r = await fn(client, ...args);
      if (r.ok) ops.push({ op: name, args });
      return r;
    };
  }
  return out as unknown as MarketingStoreOps;
}
