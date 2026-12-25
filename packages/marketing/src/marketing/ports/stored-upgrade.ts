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

/** How a client came is no longer kept: only proposals differed. */
function profile(r: unknown): unknown {
  const p = z.looseObject({ cameBy: z.string() }).safeParse(r);
  if (!p.success) return r;
  const { cameBy: _, ...rest } = p.data;
  return rest;
}

const STEPS: Record<string, (r: unknown) => unknown> = {
  "service-order": order, "job-request-routing": routing,
  profile,
};

export const marketingUpgradeStored = (collection: string,
  record: unknown): unknown => STEPS[collection]?.(record) ?? record;
