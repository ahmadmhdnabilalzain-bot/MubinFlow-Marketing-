// What was stored before services, seats, documents and platforms left
// (LEDGER 5di). A removed value never stops the store. A list entry
// that holds one is left out; a seat that has left is read as it is
// named; a record that is itself removed work is not read. The stored
// bytes are not touched.
import { MarketingAgentId } from "@payroll/contract";
import { MARKETING_COLLECTIONS, type MarketingCollection }
  from "./collections";
import { marketingAllowedThen, marketingRemovedSince }
  from "./stored-since";

const words = (s: string) => new Set(s.split(" "));

/** Seats that have left the roster. */
const SEATS = words("business-kit-designer colourist community-manager "
  + "compositor costing-analyst crm-email-specialist sound-designer "
  + "trend-analyst");
/** Every other value a stored field could hold and no longer can. */
const VALUES = words("account-plan agency-only agency-recommendation "
  + "agency-scorecard assessment-arabic assessment-conversion "
  + "assessment-copy assessment-design assessment-lifecycle "
  + "assessment-paid assessment-search assessment-social authorised "
  + "card-page "
  + "build-flows-and-segments-in-draft change-claim-price-or-legal-wording "
  + "conversion cost-model customer-content effectiveness-case email "
  + "email-and-messaging experiment-plan landing-page-build "
  + "landing-page-spec launch-test-outside-programme lifecycle-map "
  + "lifecycle-report messaging ops-review out-of-home "
  + "owner-scorecard-release pause-own-sends pinterest pinterest-ads "
  + "process-unsubscribes-and-suppression profile proposal proposal-draft "
  + "released resource-confirmation restart-stopped-test rounds-limit "
  + "rounds-near run-tests-in-test-programme self-serve "
  + "security-questionnaire-answers send-creator-brief "
  + "send-monthly-scorecard-to-owner send-survey-or-message service-plan "
  + "service-update show-service-update signage spend-extra-for-tests "
  + "standalone status stop-own-running-test test-programme vehicle "
  + "win-plan write-copy-inside-released-paid-plan");
/** Collections that are gone whole. */
const GONE = words("plan-approval plan-shown service-price "
  + "talent ugc-request ugc-strike");
/** Keys that are gone and held nothing anything reads. */
const KEYS: Record<string, string> = { profile: "cameBy" };

type Path = (string | number)[];
type Held = Record<string | number, unknown>;
const isHeld = (v: unknown): v is Held =>
  v !== null && typeof v === "object";

/** The first removed value at or under `v`, as a path, or null. */
function removed(v: unknown, at: Path): Path | null {
  if (typeof v === "string") return VALUES.has(v) ? at : null;
  if (!isHeld(v)) return null;
  for (const [k, x] of Object.entries(v)) {
    const hit = removed(x, [...at, Array.isArray(v) ? Number(k) : k]);
    if (hit) return hit;
  }
  return null;
}

/** `v` with every departed seat stood in for, to check the rest. */
function seated(v: unknown): unknown {
  if (typeof v === "string") {
    return SEATS.has(v) ? MarketingAgentId.enum["account-manager"] : v;
  }
  if (Array.isArray(v)) return v.map(seated);
  return isHeld(v) ? Object.fromEntries(Object.entries(v)
    .map(([k, x]) => [k, seated(x)])) : v;
}

/** Takes out the list entry that `path` leads to; false when the
 * value is part of what the record is. */
function takeOut(root: unknown, path: Path): boolean {
  for (let i = path.length - 1; i >= 0; i--) {
    const of = path.slice(0, i).reduce<unknown>(
      (v, k) => (v as Held)[k], root);
    if (Array.isArray(of)) { of.splice(Number(path[i]), 1); return true; }
  }
  return false;
}

/** Whether all the check still fails is who a departed author may be
 * or hand to: the record is read as it names them. */
function authorLeft(record: unknown, issues:
  readonly { path: PropertyKey[] }[]): boolean {
  const by = isHeld(record)
    ? (record["envelope"] as Held | undefined)?.["author"] : undefined;
  return typeof by === "string" && SEATS.has(by) && issues.every((i) =>
    /^envelope\.(author|handOff\.\d+\.to)$/.test(i.path.join(".")));
}

/** The two tables of a document that have one row each for the same
 * thing: the section, the two lists and the key that pairs their rows. */
const PAIRED: Record<string, [string, string, string, string]> = {
  "task-log": ["rows", "moves", "times", "n"],
  "project-plan": ["deliverables", "list", "parties", "id"],
};

/** A row left out of one paired table is left out of the other. */
function matched(record: unknown): void {
  if (!isHeld(record)) return;
  const kind = (record["envelope"] as Held | undefined)?.["artifact"];
  const pair = PAIRED[String(kind)];
  if (!pair) return;
  const [section, a, b, key] = pair;
  const at = (record["body"] as Held | undefined)?.[section];
  if (!isHeld(at) || !Array.isArray(at[a]) || !Array.isArray(at[b])) return;
  const keys = (rows: unknown) => new Set((rows as Held[])
    .map((r) => r?.[key]));
  const [inA, inB] = [keys(at[a]), keys(at[b])];
  at[a] = (at[a] as Held[]).filter((r) => inB.has(r?.[key]));
  at[b] = (at[b] as Held[]).filter((r) => inA.has(r?.[key]));
}

/** A brief that marked a competitor or its customer claims "assumed";
 * the guess read leaves them out or asks. */
function assumedBrief(record: unknown): boolean {
  if (!isHeld(record) || (record["envelope"] as Held | undefined)
    ?.["artifact"] !== "client-brief") return false;
  const body = record["body"] as Held | undefined;
  const rows = body?.["competitors"];
  return (body?.["customers"] as Held | undefined)?.["sourceOfClaims"]
    === "assumed" || (Array.isArray(rows)
    && rows.some((r) => isHeld(r) && r["evidence"] === "assumed"));
}

/** Whether a record holds anything that has been removed. */
export function marketingHoldsRemoved(record: unknown,
  collection = ""): boolean {
  return marketingRemovedSince(collection, record)
    || marketingAllowedThen(collection, record)
    || oneWay(collection, record)
    || removed(record, []) !== null
    || assumedChain("document", record) || assumedBrief(record)
    || JSON.stringify(seated(record)) !== JSON.stringify(record);
}

/** The fields that name who signed or checked a document. */
const SIGNERS = [/^envelope\.signOff\.by$/, /^body\.checks\.\d+\.by$/];

/** Whether all a record fails today is who signed or checked it: the
 * rule on that has changed since the write was made. */
export const marketingOnlySignerMoved = (issues:
  readonly { path: PropertyKey[] }[]): boolean => issues.every((i) =>
  SIGNERS.some((s) => s.test(i.path.join("."))));

/** How a stored record is read today: as `record`, or not at all. */
export type MarketingRetiredRead =
  { record: unknown } | { hidden: true };

function without(collection: string, record: unknown): unknown {
  const key = KEYS[collection];
  if (!key || !isHeld(record) || !Object.hasOwn(record, key)) {
    return record;
  }
  const { [key]: _, ...rest } = record;
  return rest;
}

/** A disclosure chain that could say a hop was assumed. The record is
 * not read: a chain with that hop dropped would tell something else. */
function assumedChain(collection: string, record: unknown): boolean {
  if (collection !== "document" || !isHeld(record)) return false;
  const body = record["body"] as Held | undefined;
  const hops = (body?.["chain"] as Held | undefined)?.["hops"];
  return Array.isArray(hops)
    && hops.some((h) => isHeld(h) && h["howKnown"] === "assumed");
}

/** Why a get of this stored record is refused. A one-way talk, a consult
 * with no turns (5dg), is work no longer done. */
export const marketingUnreadWhy = (collection: string, stored: unknown) =>
  oneWay(collection, stored)
    ? "a talk with no turn was one-way: it is not read (5dg)"
    : "no such record";

function oneWay(collection: string, record: unknown): boolean {
  if (collection !== "consult" || !isHeld(record)) return false;
  const { turns, question } = record;
  return typeof question === "string"
    && (turns === undefined || (Array.isArray(turns) && !turns.length));
}

export function marketingReadRetired(collection: string,
  stored: unknown): MarketingRetiredRead {
  if (GONE.has(collection) || assumedChain(collection, stored)
    || oneWay(collection, stored)
    || marketingRemovedSince(collection, stored)) {
    return { hidden: true };
  }
  const record = without(collection, stored);
  if (!Object.hasOwn(MARKETING_COLLECTIONS, collection)
    || removed(record, []) === null) {
    return { record };
  }
  const { schema } = MARKETING_COLLECTIONS[
    collection as MarketingCollection];
  if (schema.safeParse(record).success) return { record };
  const now = structuredClone(record);
  for (let turn = 0; turn < 100; turn++) {
    const r = schema.safeParse(seated(now));
    if (r.success || authorLeft(now, r.error.issues)) {
      return { record: now };
    }
    const hit = r.error.issues.map((i) => {
      const at = i.path as Path;
      return removed(at.reduce<unknown>(
        (v, k) => (v as Held | undefined)?.[k], now), at);
    }).find((p) => p !== null);
    if (!hit || !takeOut(now, hit)) break;
    matched(now);
  }
  return { hidden: true };
}

/** Whether a kind of document, or a collection, that has left the
 * contract is named here, so that a store holding it still opens. */
export const marketingKindRetired = (kind: string): boolean =>
  VALUES.has(kind);
export const marketingCollectionRetired = (name: string): boolean =>
  GONE.has(name);
