// The one step from a record's old stored shape to today's: orders that
// sold one round (two now, 4ry ruling), request routings that still waited
// on a quote (no quotes now) and documents holding a guess or a key
// that has left. The store
// runs it on every read. A record not of an old shape is untouched.
import { marketingNoteUnplaced } from "./stored-money";
import { MarketingAgentId, MarketingPaidMediaPlanBody }
  from "@payroll/contract";
import { z } from "zod";
import { marketingReadGuesses } from "./stored-guess";
import { marketingReadRetired } from "./stored-retired";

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

const held = (r: unknown) => (r !== null && typeof r === "object"
  ? r as Record<string, unknown> : {});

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

const Plan = MarketingPaidMediaPlanBody.shape.audiences;

/** Sections a later order took a key out of: by artifact, the section
 * and the keys it reads today. */
const READ: Record<string, [section: string, keys: () => string[]]> = {
  // no council has a time limit (5dp)
  "council-record": ["timing", () =>
    ["seconds", "targetSeconds", "thirdVendor"]],
  // a media plan's audiences are those its schema names, no others
  "paid-media-plan": ["audiences", () => Object.keys(Plan.shape)],
};

/** A document written before its key left is read without it. */
function keyLeft(r: unknown): unknown {
  const read = READ[String(held(held(r)["envelope"])["artifact"])];
  if (!read) return r;
  const [at, keys] = read;
  const body = held(held(r)["body"]);
  const had = Object.entries(held(body[at]));
  const known = new Set(keys());
  const kept = had.filter(([k]) => known.has(k));
  return kept.length === had.length ? r : { ...held(r),
    body: { ...body, [at]: Object.fromEntries(kept) } };
}

const STEPS: Record<string, (r: unknown) => unknown> = {
  "service-order": order, "job-request-routing": routing,
  consult, document: (r) => keyLeft(marketingReadGuesses(r)),
};

export const marketingUpgradeStored = (collection: string,
  record: unknown): unknown => STEPS[collection]?.(record) ?? record;

/** A stored record as a read answers it, or `undefined` when it is
 * work that is no longer done and is not read. */
export function marketingReadStored(collection: string,
  record: unknown): unknown {
  const now = marketingUpgradeStored(collection, record);
  const r = marketingReadRetired(collection, now);
  if ("record" in r) return r.record;
  marketingNoteUnplaced(collection, now);
  return undefined;
}
