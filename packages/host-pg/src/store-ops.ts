// The Store's operations over rows. The same code serves a plain call
// (its own short transaction, holding the client's lock) and the
// handle of a transaction (the transaction's connection, the lock
// already held). Each decision is the in-memory Store's.
import {
  marketingBriefYesRule, marketingBuiltFromNew, marketingBuiltFromRule,
  marketingJobNamed,
  marketingCopy, marketingOk, marketingStoredRefusal, marketingTalkNamed,
  MARKETING_TALK_UNHELD, marketingTalkEmpty, MARKETING_TALK_EMPTY,
  marketingTalkDropped, MARKETING_TALK_KEPT,
  marketingUpgradeStored,
  type MarketingCollection,
  type MarketingStoreOps, marketingValidRange,
} from "@payroll/marketing/marketing";
import type { ClientDb } from "./scope";
import {
  asRecord, byKey, check, columnsOf, defOf, isClient, jobRefusal, lower, no,
  type Refusal,
} from "./rules";
import { leaseOps } from "./store-lease";
import { S } from "./stmts";

/** Runs `fn` over one client's rows: a write holds the client's lock
 * until it is done; a read does not need it. */
export type Exec = <T>(client: string, fn: (db: ClientDb) => Promise<T>) =>
Promise<T>;

/** How the operations reach the database. */
export type Reach = { write: Exec; read: Exec };

const json = (v: unknown) => JSON.stringify(v);

/** Builds the operations; `only` limits them to one client (a
 * transaction's handle), and `open` says whether it may still be used. */
export function pgStoreOps(reach: Reach, only?: string,
  open: () => boolean = () => true): MarketingStoreOps {
  const guard = (client: unknown): Refusal | null => {
    if (!open()) return no("transaction-closed", "the transaction ended");
    if (!isClient(client)) return no("client-mismatch", "not a client");
    return only !== undefined && only !== client
      ? no("client-mismatch", "a transaction holds one client") : null;
  };
  return {
    create: async (client, c, r) => put(reach, guard, client, c, r, null),
    replace: async (client, c, r, v) =>
      put(reach, guard, client, c, r, v),
    get: async (client, c, key) => {
      const bad = guard(client) ?? lower(key);
      if (bad) return bad;
      if (!defOf(c)) return no("invalid-record", "no such collection");
      if (typeof key !== "string") return no("not-found", "no such record");
      const row = (await reach.read(client, (db) =>
        db.run(S.recGet, c, key))).rows[0];
      const why = row
        && marketingStoredRefusal(c, asRecord(row.record));
      if (why) return no("invalid-record", why);
      return row ? marketingOk({ record: marketingCopy(
        marketingUpgradeStored(c, asRecord(row.record))) as never,
        version: Number(row.version) })
        : no("not-found", "no such record");
    },
    list: async (client, c, filter) => list(reach, guard, client, c, filter),
    many: async (client, cs) => many(reach, guard, client, cs),
    range: async (client, c, q) => range(reach, guard, client, c, q),
    remove: async (client, c, key, v) =>
      remove(reach, guard, client, c, key, v),
    ...leaseOps(reach, guard),
  };
}

async function put(reach: Reach, guard: (c: unknown) => Refusal | null,
  client: string, c: MarketingCollection, value: unknown,
  version: number | null) {
  const bad = guard(client);
  if (bad) return bad;
  if (version !== null && defOf(c)?.createOnly) {
    return no("create-only", "this collection is written once");
  }
  if (version !== null && !Number.isInteger(version)) {
    return no("version-mismatch", "a version is a whole number");
  }
  const k = check(client, c, value);
  if ("ok" in k) return k;
  const cols = columnsOf(c, k.record);
  return reach.write(client, async (db) => {
    const bad2 = await jobRefusal(c, k.record, async (coll, key) => {
      const row = (await db.run(S.recGet, coll, key)).rows[0];
      return row ? asRecord(row.record) : null;
    });
    if (bad2) return bad2;
    if (marketingTalkEmpty(c, k.record, version !== null)) {
      return no("invalid-record", MARKETING_TALK_EMPTY);
    }
    const talk = version === null
      ? marketingTalkNamed(c, k.record) : undefined;
    if (talk !== undefined
      && !(await db.run(S.recGet, "consult", talk)).rows[0]) {
      return no("invalid-record", MARKETING_TALK_UNHELD);
    }
    const before = c !== "document" ? undefined
      : (await db.run(S.recGet, c, k.key)).rows[0];
    // a create on a taken key writes nothing: it answers "exists" below
    const refs = version === null && before ? [] : marketingBuiltFromNew(c,
      k.record, before ? asRecord(before.record) : undefined);
    if (refs.length > 0) {
      const rows = async (coll: "document" | "signup-order") =>
        (await db.run(S.recList, coll)).rows.map((r) => asRecord(r.record));
      const held = await rows("document");
      const named = marketingJobNamed(k.record);
      const job = named === undefined ? undefined
        : (await db.run(S.recGet, "job", named)).rows[0];
      const unheld = marketingBuiltFromRule(refs, k.record, held)
        ?? (job ? marketingBriefYesRule(refs, held,
          asRecord(job.record) as never, await rows("signup-order")) : null);
      if (unheld) return no("invalid-record", unheld);
    }
    // read first: the write below is pinned to the version read here
    if (c === "consult" && version !== null) {
      const old = (await db.run(S.recGet, c, k.key)).rows[0];
      if (old && Number(old.version) === version
        && marketingTalkDropped(c, asRecord(old.record), k.record)) {
        return no("invalid-record", MARKETING_TALK_KEPT);
      }
    }
    // no unique key to look for: one statement tries the write, and a
    // refusal is only then looked into
    if (cols.unique === null) {
      const one = [c, k.key, json(k.record), null, cols.state, cols.due,
        cols.lease];
      const r = version === null ? await db.run(S.recInsertNew, ...one)
        : await db.run(S.recUpdateAt, ...one, version);
      if (r.rows[0]) return marketingOk({ version: Number(
        r.rows[0].version) });
    }
    const at = (await db.run(S.recGet, c, k.key)).rows[0];
    if (version === null && at) return no("exists", "the key is taken");
    if (version !== null && !at) return no("not-found", "no such record");
    if (at && Number(at.version) !== version) {
      return no("version-mismatch", "the record has changed");
    }
    if (cols.unique !== null && (await db.run(S.recTaken, c, cols.unique,
      k.key)).rows.length > 0) {
      return no("duplicate-key", "a unique key is already held");
    }
    const args = [c, k.key, json(k.record), cols.unique, cols.state,
      cols.due, cols.lease];
    if (!at) {
      await db.run(S.recInsert, ...args);
      return marketingOk({ version: 1 });
    }
    const r = await db.run(S.recUpdate, ...args);
    return marketingOk({ version: Number(r.rows[0]!.version) });
  });
}

/** The refusal for rows that hold a record no read takes. */
function unread(c: string, rows: readonly { record?: unknown }[]) {
  for (const r of rows) {
    const why = marketingStoredRefusal(c, asRecord(r.record));
    if (why) return no("invalid-record", why);
  }
  return null;
}

async function list(reach: Reach, guard: (c: unknown) => Refusal | null,
  client: string, c: MarketingCollection,
  filter?: (r: never) => boolean) {
  const bad = guard(client);
  if (bad) return bad;
  if (!defOf(c) || (filter !== undefined && typeof filter !== "function")) {
    return no("invalid-record", "no such collection or filter");
  }
  const rows = (await reach.read(client, (db) =>
    db.run(S.recList, c))).rows;
  const why = unread(c, rows);
  if (why) return why;
  const out = rows.sort((a, b) => byKey(String(a.key), String(b.key)))
    .map((r) => ({ record: marketingCopy(
      marketingUpgradeStored(c, asRecord(r.record))) as never,
      version: Number(r.version) }))
    .filter((x) => !filter || filter(x.record));
  return marketingOk({ records: out });
}

async function many(reach: Reach, guard: (c: unknown) => Refusal | null,
  client: string, cs: readonly MarketingCollection[]) {
  const bad = guard(client);
  if (bad) return bad;
  if (!Array.isArray(cs) || cs.some((c) => !defOf(c))) {
    return no("invalid-record", "no such collection");
  }
  const rows = (await reach.read(client, (db) =>
    db.run(S.recMany, cs.join(",")))).rows;
  for (const c of cs) {
    const why = unread(c, rows.filter((r) => String(r.collection) === c));
    if (why) return why;
  }
  const by: Record<string, { key: string; record: never;
    version: number }[]> = {};
  for (const c of cs) by[c] = [];
  for (const r of rows.sort((a, b) => byKey(String(a.key), String(b.key)))) {
    by[String(r.collection)]?.push({ key: String(r.key),
      record: marketingCopy(marketingUpgradeStored(String(r.collection),
        asRecord(r.record))) as never, version: Number(r.version) });
  }
  return marketingOk({ byCollection: by });
}

async function range(reach: Reach, guard: (c: unknown) => Refusal | null,
  client: string, c: MarketingCollection, q: unknown) {
  const bad = guard(client);
  if (bad) return bad;
  if (!defOf(c) || !marketingValidRange(q)) {
    return no("invalid-record", "no such collection or range");
  }
  const rows = (await reach.read(client, (db) =>
    db.run(S.recRange, c, q.from, q.to, q.limit))).rows;
  const why = unread(c, rows);
  if (why) return why;
  return marketingOk({ records: rows.map((r) => ({
    record: marketingCopy(
      marketingUpgradeStored(c, asRecord(r.record))) as never,
    version: Number(r.version) })) });
}

async function remove(reach: Reach, guard: (c: unknown) => Refusal | null,
  client: string, c: MarketingCollection, key: string, v: number) {
  const bad = guard(client) ?? lower(key);
  if (bad) return bad;
  if (!defOf(c)) return no("invalid-record", "no such collection");
  if (defOf(c)?.createOnly) {
    return no("create-only", "this collection is written once");
  }
  if (typeof key !== "string") return no("not-found", "no such record");
  return reach.write(client, async (db) => {
    const e = (await db.run(S.recGet, c, key)).rows[0];
    if (!e) return no("not-found", "no such record");
    if (Number(e.version) !== v) {
      return no("version-mismatch", "has changed");
    }
    await db.run(S.recDelete, c, key);
    return marketingOk();
  });
}
