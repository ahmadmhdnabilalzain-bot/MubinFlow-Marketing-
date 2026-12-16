// What the Store decides before it touches a row: the same rules as
// the in-memory Store, written once, with no database in them.
import {
  MarketingClientId, Timestamp, marketingLowerIdsOnly,
} from "@payroll/contract";
import {
  MARKETING_COLLECTIONS, marketingJobNamed, marketingJobNeeds,
  marketingJobRule, marketingRefuse,
  type MarketingCollection, type MarketingStoreCode,
} from "@payroll/marketing/marketing";

/** A refusal of the Store. */
export const no = (c: MarketingStoreCode, m: string) =>
  marketingRefuse(c, m);
/** The refusal type, for a guard that may answer with one. */
export type Refusal = ReturnType<typeof no>;

type Def = { schema: { safeParse(v: unknown): any };
  key(r: any): string; createOnly: boolean };

/** The definition of a collection, if there is one. */
export const defOf = (c: unknown): Def | undefined =>
  typeof c === "string" && Object.hasOwn(MARKETING_COLLECTIONS, c)
    ? MARKETING_COLLECTIONS[c as MarketingCollection] : undefined;

/** Refuses a key with an upper-case id in it: one id, one spelling. */
export const lower = (key: unknown) => typeof key === "string"
  && !marketingLowerIdsOnly(key)
  ? no("invalid-record", "an id is a lower-case UUID") : null;

/** A timestamp as milliseconds; NaN if it is not a timestamp. */
export const instant = (v: unknown): number =>
  typeof v === "string" && Timestamp.safeParse(v).success
    ? Date.parse(v) : Number.NaN;

/** Whether a name is a client the Store may hold. */
export const isClient = (c: unknown) =>
  MarketingClientId.safeParse(c).success;

/** The record a caller gave, checked: its key and its parsed form. */
export type Checked = { key: string; record: unknown };

/** Checks a record against its schema and its client. */
export function check(client: string, c: MarketingCollection,
  value: unknown): Checked | Refusal {
  const def = defOf(c);
  if (!def) return no("invalid-record", "no such collection");
  const r = def.schema.safeParse(value);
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

/** The columns a record fills besides its key and version. */
export type Columns = {
  unique: string | null; state: string | null;
  due: number | null; lease: number | null;
};

const num = (n: number) => (Number.isNaN(n) ? null : n);

/** The unique key, and for an action its state, due time and lease. */
export function columnsOf(c: string, r: any): Columns {
  const none = { unique: null, state: null, due: null, lease: null };
  if (c === "action") {
    return { unique: String(r.idempotencyKey), state: String(r.state),
      due: num(instant(r.dueAt)),
      lease: r.state === "leased" ? num(instant(r.leaseUntil)) : null };
  }
  if (c === "media-job") {
    return { ...none, unique: JSON.stringify(
      [r.piece, r.stepId, r.attempt]) };
  }
  return none;
}

/** A record as stored, read back. */
export const asRecord = (v: unknown): any =>
  typeof v === "string" ? JSON.parse(v) : v;

/** Key order, as the in-memory Store sorts it. */
export const byKey = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

/** The job rule, for a write: reads the client's folder and the job
 * the record names through `get`, and asks the rule. */
export async function jobRefusal(c: MarketingCollection, record: unknown,
  get: (collection: string, key: string) => Promise<unknown>):
  Promise<Refusal | null> {
  if (!marketingJobNeeds(c)) return null;
  const named = marketingJobNamed(record);
  const client = (record as { client?: string }).client ?? "";
  const why = marketingJobRule(c, record, await get("client-file", client),
    named === undefined ? null : await get("job", named));
  return why ? no("invalid-record", why) : null;
}
