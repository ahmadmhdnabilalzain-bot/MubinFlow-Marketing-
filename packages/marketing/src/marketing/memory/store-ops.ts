// The Store's operations over one client's data: shared by the plain
// store and by a transaction, which runs them on a copy.
import type { MarketingOrderYes } from "../ports/built-from-rule";
import {
  MarketingClientId, Timestamp, marketingLowerIdsOnly,
  type MarketingAction,
} from "@payroll/contract";
import {
  MARKETING_COLLECTIONS, marketingCopy, marketingJobNamed,
  marketingBriefYesRule, marketingBuiltFromNew, marketingBuiltFromRule,
  marketingJobRule, marketingOk, marketingRefuse, marketingHoldsRemoved,
  marketingReadStored, marketingOnlySignerMoved,
  marketingTalkNamed, MARKETING_TALK_UNHELD, marketingTalkEmpty,
  MARKETING_TALK_EMPTY, marketingUpgradeStored, marketingTalkDropped,
  MARKETING_TALK_KEPT,
  type MarketingCollection, type MarketingStoreCode,
  type MarketingStoreOps, marketingValidRange,
} from "../ports";

/** One stored record and the version a caller must match. */
export type MarketingStoreEntry = { version: number; record: unknown };
/** One client's records: collection, then key. */
export type MarketingClientData = Map<string, Map<string, MarketingStoreEntry>>;

type Def = { schema: { safeParse(v: unknown): any };
  key(r: any): string; createOnly: boolean };
const defOf = (c: unknown): Def | undefined =>
  typeof c === "string" && Object.hasOwn(MARKETING_COLLECTIONS, c)
    ? MARKETING_COLLECTIONS[c as MarketingCollection] : undefined;
/** Refuses a key with an upper-case id in it: one id has one spelling. */
const lower = (key: unknown) => typeof key === "string"
  && !marketingLowerIdsOnly(key)
  ? no("invalid-record", "an id is a lower-case UUID") : null;
const instant = (v: unknown): number =>
  typeof v === "string" && Timestamp.safeParse(v).success
    ? Date.parse(v) : Number.NaN;
const no = (c: MarketingStoreCode, m: string) => marketingRefuse(c, m);

function table(data: MarketingClientData, c: string) {
  let t = data.get(c);
  if (!t) data.set(c, t = new Map());
  return t;
}

/** Whether a unique key of the record is held by another record. */
function taken(data: MarketingClientData, c: string, key: string, r: any) {
  const others = [...(data.get(c) ?? [])].filter(([k]) => k !== key)
    .map(([, e]) => e.record as any);
  if (c === "action") {
    return others.some((o) => o.idempotencyKey === r.idempotencyKey);
  }
  if (c === "media-job") {
    return others.some((o) => o.piece === r.piece
      && o.stepId === r.stepId && o.attempt === r.attempt);
  }
  return false;
}

/** The rows a read answers, each as it is read today. */
function readable(c: string,
  rows: [string, { record: unknown; version: number }][]) {
  return rows.flatMap(([, e]) => {
    const read = marketingReadStored(c, e.record);
    return read === undefined ? [] : [{ record: marketingCopy(read) as
      never, version: e.version }];
  });
}

type Checked = { key: string; record: unknown };
function check(client: string, c: MarketingCollection, value: unknown,
  replayed: boolean): Checked | ReturnType<typeof no> {
  const def = defOf(c);
  if (!def) return no("invalid-record", "no such collection");
  let r = def.schema.safeParse(value);
  // a write played again is kept as it was made, though a value in it
  // has since been removed, or who may sign it has changed
  if (!r.success && replayed && (marketingHoldsRemoved(value)
    || (c === "document"
      && marketingOnlySignerMoved(r.error.issues)))) {
    r = { success: true, data: value };
  }
  if (!r.success) {
    const at = r.error.issues.map((i: any) => i.path.join(".") || "(record)");
    return no("invalid-record", `fails its schema at ${at.slice(0, 5)}`);
  }
  const own = (r.data as { client?: string }).client;
  if (own !== undefined && own !== client) {
    return no("client-mismatch", "the record belongs to another client");
  }
  return { key: def.key(r.data), record: r.data };
}

/** Builds the operations over `data(client)`; `only` limits them to
 * one client (a transaction). */
export function marketingStoreOps(
  data: (client: string) => MarketingClientData, only?: string,
  open: () => boolean = () => true,
  replaying: () => boolean = () => false,
  orderYes?: () => MarketingOrderYes | null,
): MarketingStoreOps {
  const guard = (client: string) => {
    if (!open()) return no("transaction-closed", "the transaction ended");
    if (!MarketingClientId.safeParse(client).success) {
      return no("client-mismatch", "not a client");
    }
    return only !== undefined && only !== client
      ? no("client-mismatch", "a transaction holds one client") : null;
  };
  const put = (client: string, c: MarketingCollection, value: unknown,
    version: number | null) => {
    const bad = guard(client); if (bad) return bad;
    if (version !== null && defOf(c)?.createOnly) {
      return no("create-only", "this collection is written once");
    }
    if (version !== null && !Number.isInteger(version)) {
      return no("version-mismatch", "a version is a whole number");
    }
    const k = check(client, c, value, replaying()); if ("ok" in k) return k;
    const d = data(client), t = table(d, c), at = t.get(k.key);
    const named = marketingJobNamed(k.record);
    const why = marketingJobRule(c, k.record,
      d.get("client-file")?.get(client)?.record ?? null,
      named === undefined ? null : d.get("job")?.get(named)?.record
        ?? null);
    if (why) return no("invalid-record", why);
    // a write played again was accepted when it was made
    const live = !replaying();
    if (live && marketingTalkEmpty(c, k.record, version !== null)) {
      return no("invalid-record", MARKETING_TALK_EMPTY);
    }
    const talk = live && version === null
      ? marketingTalkNamed(c, k.record) : undefined;
    if (talk !== undefined && !d.get("consult")?.has(talk)) {
      return no("invalid-record", MARKETING_TALK_UNHELD);
    }
    // a create on a taken key writes nothing: it answers "exists" below
    const refs = live && !(version === null && at)
      ? marketingBuiltFromNew(c, k.record, at?.record) : [];
    if (refs.length > 0) {
      const held = [...table(d, "document").values()].map((x) => x.record);
      const unheld = marketingBuiltFromRule(refs, k.record, held)
        ?? marketingBriefYesRule(refs, held, named === undefined
          ? undefined : d.get("job")?.get(named)?.record as never,
        [...table(d, "signup-order").values()].map((x) => x.record),
        orderYes?.());
      if (unheld) return no("invalid-record", unheld);
    }
    if (version === null && at) return no("exists", "the key is taken");
    if (version !== null && !at) return no("not-found", "no such record");
    if (version !== null && at!.version !== version) {
      return no("version-mismatch", "the record has changed");
    }
    if (live && at && marketingTalkDropped(c, at.record, k.record)) {
      return no("invalid-record", MARKETING_TALK_KEPT);
    }
    if (taken(d, c, k.key, k.record)) {
      return no("duplicate-key", "a unique key is already held");
    }
    const next = (at?.version ?? 0) + 1;
    t.set(k.key, { version: next, record: marketingCopy(k.record) });
    return marketingOk({ version: next });
  };
  return {
    create: async (client, c, r) => put(client, c, r, null),
    replace: async (client, c, r, v) => put(client, c, r, v),
    get: async (client, c, key) => {
      const bad = guard(client) ?? lower(key); if (bad) return bad;
      if (!defOf(c)) return no("invalid-record", "no such collection");
      const e = data(client).get(c)?.get(key);
      const read = e && marketingReadStored(c, e.record);
      return read === undefined ? no("not-found", "no such record")
        : marketingOk({ record: marketingCopy(read) as never,
          version: e!.version });
    },
    list: async (client, c, filter) => {
      const bad = guard(client); if (bad) return bad;
      if (!defOf(c) || (filter !== undefined
        && typeof filter !== "function")) {
        return no("invalid-record", "no such collection or filter");
      }
      const rows = readable(c, [...(data(client).get(c) ?? [])]
        .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)))
        .filter((x) => !filter || filter(x.record));
      return marketingOk({ records: rows });
    },
    range: async (client, c, q) => {
      const bad = guard(client); if (bad) return bad;
      if (!defOf(c) || !marketingValidRange(q)) {
        return no("invalid-record", "no such collection or range");
      }
      const rows = readable(c, [...(data(client).get(c) ?? [])]
        .filter(([k]) => k >= q.from && k <= q.to)
        .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)))
        .slice(0, q.limit);
      return marketingOk({ records: rows });
    },
    remove: async (client, c, key, v) => {
      const bad = guard(client) ?? lower(key); if (bad) return bad;
      if (!defOf(c)) return no("invalid-record", "no such collection");
      if (defOf(c)?.createOnly) {
        return no("create-only", "this collection is written once");
      }
      const t = data(client).get(c), e = t?.get(key);
      if (!t || !e) return no("not-found", "no such record");
      if (e.version !== v) return no("version-mismatch", "has changed");
      t.delete(key);
      return marketingOk();
    },
    ...leaseOps(data, guard),
  };
}

type Lease = Pick<MarketingStoreOps,
  "leaseDue" | "returnLease" | "expireLeases">;

function actions(d: MarketingClientData) {
  return [...(d.get("action") ?? [])].map(([, e]) => e);
}

function leaseOps(
  data: (client: string) => MarketingClientData,
  guard: (client: string) => ReturnType<typeof no> | null,
): Lease {
  const set = (e: MarketingStoreEntry, a: MarketingAction) => {
    e.record = a; e.version += 1;
  };
  const free = (a: MarketingAction): MarketingAction => {
    const { leaseUntil: _gone, ...rest } = a;
    return { ...rest, state: "stored" };
  };
  return {
    leaseDue: async (client, q) => {
      const bad = guard(client); if (bad) return bad;
      const now = instant(q?.now), until = instant(q?.until);
      if (Number.isNaN(now) || Number.isNaN(until) || until <= now) {
        return no("invalid-record", "now and until are timestamps, "
          + "and until is after now");
      }
      if (!Number.isInteger(q.limit) || q.limit < 1) {
        return no("invalid-record", "limit is a whole number above zero");
      }
      const due = actions(data(client)).filter((e) => {
        const a = e.record as MarketingAction;
        return (a.state === "stored" && instant(a.dueAt) <= now)
          || (a.state === "leased" && instant(a.leaseUntil) <= now);
      }).sort((x, y) => instant((x.record as MarketingAction).dueAt)
        - instant((y.record as MarketingAction).dueAt))
        .slice(0, q.limit);
      const leased = due.map((e) => {
        set(e, { ...(e.record as MarketingAction), state: "leased",
          leaseUntil: q.until });
        return { action: marketingCopy(e.record as MarketingAction),
          version: e.version };
      });
      return marketingOk({ leased });
    },
    returnLease: async (client, id, version) => {
      const bad = guard(client) ?? lower(id); if (bad) return bad;
      const e = data(client).get("action")?.get(id);
      const a = e?.record as MarketingAction | undefined;
      if (!e || !a || a.state !== "leased" || e.version !== version) {
        return no("lease-lost", "the lease is not held at this version");
      }
      set(e, free(a));
      return marketingOk({ version: e.version });
    },
    expireLeases: async (client, now) => {
      const bad = guard(client); if (bad) return bad;
      if (Number.isNaN(instant(now))) {
        return no("invalid-record", "now is a timestamp");
      }
      const gone: string[] = [];
      for (const e of actions(data(client))) {
        const a = e.record as MarketingAction;
        if (a.state === "leased" && instant(a.leaseUntil) <= instant(now)) {
          set(e, free(a)); gone.push(a.id);
        }
      }
      return marketingOk({ expired: gone });
    },
  };
}
