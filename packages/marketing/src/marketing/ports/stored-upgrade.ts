// The one step from a record's old stored shape to today's: orders that
// sold one round (two now, 4ry ruling) and request routings that still
// waited on a quote (no quotes now). The store runs it on every read.
// A record that is not of an old shape comes back untouched.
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

/** Why a stored record cannot be read, or null. */
export function marketingStoredRefusal(collection: string,
  record: unknown): string | null {
  const r = held(record);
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

const STEPS: Record<string, (r: unknown) => unknown> = {
  "service-order": order, "job-request-routing": routing,
  profile,
};

export const marketingUpgradeStored = (collection: string,
  record: unknown): unknown => STEPS[collection]?.(record) ?? record;
