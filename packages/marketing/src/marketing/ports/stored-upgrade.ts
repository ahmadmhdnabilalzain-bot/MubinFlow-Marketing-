// The one step from a record's old stored shape to today's: orders that
// sold one round (two now, 4ry ruling) and request routings that still
// waited on a quote (no quotes now). The store runs it on every read.
// A record that is not of an old shape comes back untouched.
import { MarketingAgentId } from "@payroll/contract";
import { z } from "zod";

const Order = z.looseObject({
  estimate: z.looseObject({ roundsSold: z.literal(1) }) });
const Routing = z.looseObject({
  client: z.string(), jobNumber: z.string(), n: z.number(),
  request: z.string(), reason: z.string(), askedAt: z.string(),
  state: z.enum(["awaiting-quote", "quoted", "paid", "used"]),
  priceFils: z.number().optional(), order: z.string().optional(),
  paidAt: z.string().optional(), round: z.number().optional(),
});
function order(r: unknown): unknown {
  const o = Order.safeParse(r);
  return o.success ? { ...o.data,
    estimate: { ...o.data.estimate, roundsSold: 2 } } : r;
}

/** What a paid or quoted routing held is kept under `was`. */
function routing(r: unknown): unknown {
  const p = Routing.safeParse(r);
  if (!p.success) return r;
  const { client, jobNumber, n, request, reason, askedAt } = p.data;
  const { state, priceFils, order: paidBy, paidAt, round } = p.data;
  const was = { state, ...(priceFils ? { priceFils } : {}),
    ...(paidBy ? { order: paidBy } : {}), ...(paidAt ? { paidAt } : {}),
    ...(round ? { round } : {}) };
  return { client, jobNumber, n, request, reason, askedAt,
    state: "recorded", was };
}

/** Keys a stored record may still hold although its type dropped them
 * (LEDGER 5di). Each is dropped on a read only at the one value that
 * changes nothing; any other value is refused by name. A new write with
 * the key is refused by the type itself. */
const RETIRED: Record<string, Record<string, unknown>> = {
  profile: { cameBy: "self-serve" },
};

const held = (r: unknown) => (r !== null && typeof r === "object"
  ? r as Record<string, unknown> : {});

/** A client's fact is stated by the client or not given: a brief
 * stored with one filled in by guess is refused by the field's name,
 * and the order is asked again. */
const G = "goalTargetCeilingLeadDefinition";
const FACTS: [string, string][] = [[G, "baselineValue"],
  [G, "targetValue"], [G, "targetDate"], [G, "costCeiling"],
  ["budget", "mediaMonthly"], ["budget", "agencyFee"]];

function guessed(r: Record<string, unknown>): string | null {
  if (held(r["envelope"])["artifact"] !== "client-brief") return null;
  const at = FACTS.filter(([a, b]) =>
    Object.hasOwn(held(held(held(r["body"])[a])[b]), "assumed"))
    .map(([a, b]) => `${a}.${b}`);
  return at.length === 0 ? null : `the stored client-brief holds a guess `
    + `at ${at.join(", ")}, which is not read: ask the order again`;
}

/** Why a stored record cannot be read, or null. */
export function marketingStoredRefusal(collection: string,
  record: unknown): string | null {
  const r = held(record);
  const why = collection === "document" ? guessed(r) : null;
  if (why) return why;
  for (const [key, ok] of Object.entries(RETIRED[collection] ?? {})) {
    if (Object.hasOwn(r, key) && r[key] !== ok) {
      return `the stored ${collection} holds the retired key "${key}" as `
        + `${JSON.stringify(r[key])}, which is not read`;
    }
  }
  return null;
}

function profile(r: unknown): unknown {
  if (held(r)["cameBy"] !== "self-serve") return r;
  const { cameBy: _, ...rest } = held(r);
  return rest;
}

/** A consult as written before 25 December 2026 (midnight in the UAE):
 * exactly its old fields, so no other record is taken for one. */
const Consult = z.strictObject({ id: z.string(), client: z.string(),
  asker: z.string(), to: z.string(), askerTask: z.string(),
  consultTask: z.string(), n: z.number(), question: z.string(),
  options: z.array(z.string()).optional(), ref: z.unknown().optional(),
  jobRef: z.string().optional(), state: z.enum(["open", "answered"]),
  answer: z.string().optional(), choice: z.number().optional(),
  askedAt: z.string().refine((at) => Date.parse(at)
    < Date.parse("2026-12-24T20:00:00.000Z")),
  answeredAt: z.string().optional() });

/** It had no turns, and is given none: nobody said a word in it that
 * the talk rule can count. A seat it names that has left the roster is
 * kept under `was`, and a seat that reads stands in its place. */
function consult(r: unknown): unknown {
  const c = Consult.safeParse(r);
  if (!c.success) return r;
  const gone = (id: string) => !MarketingAgentId.safeParse(id).success;
  const { asker, to } = c.data;
  const was = { ...(gone(asker) ? { asker } : {}),
    ...(gone(to) ? { to } : {}) };
  return { ...(r as object), channel: "consult", turns: [],
    ...(was.asker ? { asker: "operations-manager" } : {}),
    ...(was.to ? { to: "account-manager" } : {}),
    ...(was.asker || was.to ? { was } : {}) };
}

const STEPS: Record<string, (r: unknown) => unknown> = {
  "service-order": order, "job-request-routing": routing,
  profile, consult,
};

export const marketingUpgradeStored = (collection: string,
  record: unknown): unknown => STEPS[collection]?.(record) ?? record;
