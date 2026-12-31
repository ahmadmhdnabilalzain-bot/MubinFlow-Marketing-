// The store and the records of a live host, every talk they file held to
// its points (engine/talk-filing.ts).
import {
  marketingPointsSeated, marketingTalkFiledWhole, marketingTalkOnto,
  marketingTalkOwed, marketingTalkPointKey, marketingTalkPointsAsked,
  marketingTalkWholeOf, type MarketingPointsGot, type MarketingTalk,
} from "@payroll/engine/marketing";
import type { MarketingStore, MarketingStoreOps } from "../ports";

export { marketingPointsSeat, type MarketingPointsSeat }
  from "@payroll/engine/marketing";

const OWED = Symbol("points owed");
type Write = { t: MarketingTalk; before: MarketingTalk | undefined };
/** What one run of a step met: writes stopped, and turns it had whole. */
type Run = { owes: Write[]; whole: number };
/** Runs in a row that may get no further: every one asks a paid seat. */
const NO_FURTHER = 3;

/** A transaction's handle: a turn still owed its points stops the write,
 * and `run` names it. */
function handle(tx: MarketingStoreOps, got: Map<string, MarketingPointsGot>,
  run: Run): MarketingStoreOps {
  const write = async (name: "create" | "replace", client: string,
    of: string, t: MarketingTalk, rest: unknown[]) => {
    const fn = tx[name] as (...a: unknown[]) => Promise<never>;
    if (of !== "consult") return fn(client, of, t, ...rest);
    const was = name === "replace"
      ? await tx.get(client, "consult", t.id) : undefined;
    const before = was?.ok ? was.record as MarketingTalk : undefined;
    const due = marketingTalkOwed(t, before)
      .map(({ x }) => got.get(marketingTalkPointKey(t, x)));
    if (due.some((g) => !g) && !due.some((g) => g && "why" in g)) {
      run.owes.push({ t, before });
      throw OWED;
    }
    run.whole += due.length;
    marketingTalkOnto(t, marketingTalkWholeOf(t, before, got));
    return fn(client, of, t, ...rest);
  };
  return { ...tx,
    create: (c: string, of: string, t: MarketingTalk, ...r: unknown[]) =>
      write("create", c, of, t, r),
    replace: (c: string, of: string, t: MarketingTalk, ...r: unknown[]) =>
      write("replace", c, of, t, r),
  } as unknown as MarketingStoreOps;
}

/** `store`, every talk it files held to the points. The seat is asked
 * outside the transaction: a step that owes points is rolled back, the
 * points asked for and the step run again. */
export function marketingPointedStore(store: MarketingStore):
  MarketingStore {
  const transaction = async (client: string,
    step: (tx: MarketingStoreOps) => Promise<unknown>) => {
    const got = new Map<string, MarketingPointsGot>();
    for (let most = -1, still = 0; ;) {
      const run: Run = { owes: [], whole: 0 };
      let out: unknown;
      try {
        out = await store.transaction(client, (async (tx: MarketingStoreOps) =>
        {
          const r = await step(marketingPointsSeated()
            ? handle(tx, got, run) : tx);
          // a caller that caught the stop commits nothing all the same
          if (run.owes.length) throw OWED;
          return r;
        }) as never);
      } catch (e) {
        if (e !== OWED) throw e;
      }
      if (!run.owes.length) return out;
      // a step that names its talk anew at each run would be asked for ever
      still = run.whole > most ? 0 : still + 1;
      most = Math.max(most, run.whole);
      if (still === NO_FURTHER) {
        throw new Error(`the talk ${run.owes[0]!.t.id} is another at every `
          + "run of its step: its points are asked no more");
      }
      for (const w of run.owes) {
        await marketingTalkPointsAsked(w.t, w.before, got);
      }
    }
  };
  const one = (name: "create" | "replace") => (client: string, of: string,
    ...rest: unknown[]) => {
    const plain = store[name] as (...a: unknown[]) => Promise<unknown>;
    return of !== "consult" || !marketingPointsSeated()
      ? plain(client, of, ...rest) : transaction(client, (tx) =>
        (tx[name] as typeof plain)(client, of, ...rest));
  };
  return { ...store, transaction, create: one("create"),
    replace: one("replace") } as unknown as MarketingStore;
}

/** Every talk held anywhere inside a record's value. */
function talksIn(v: unknown, out: MarketingTalk[] = []) {
  if (typeof v !== "object" || v === null) return out;
  const t = v as Partial<MarketingTalk>;
  if (typeof t.id === "string" && typeof t.asker === "string"
    && typeof t.to === "string" && Array.isArray(t.turns)) {
    out.push(t as MarketingTalk);
  } else for (const x of Object.values(v)) talksIn(x, out);
  return out;
}

type Records = {
  get(collection: string, key: string): Promise<unknown>;
  put(collection: string, key: string, value: unknown): Promise<void>;
};

/** Records that hold talks of their own (ads, search, the click cap):
 * each one filed is held to the points like a talk of the store. */
export function marketingPointedRecords<R extends Records>(records: R): R {
  return { ...records, put: async (c: string, k: string, v: unknown) => {
    const talks = marketingPointsSeated() ? talksIn(v) : [];
    if (talks.length) {
      const had = talksIn(await records.get(c, k));
      for (const t of talks) {
        await marketingTalkFiledWhole(t, had.find((x) => x.id === t.id));
      }
    }
    return records.put(c, k, v);
  } };
}
