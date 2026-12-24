// The one step from a record's old stored shape to today's: orders that
// sold one round (two now, 4ry ruling), request routings that still
// waited on a quote (no quotes now) and operator settings allowing more
// than two paid attempts (4k). The store runs it on every read.
// A record that is not of an old shape comes back untouched.
import { MARKETING_MOST_MAKES } from "@payroll/contract";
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
const Plan = z.looseObject({
  envelope: z.looseObject({ artifact: z.literal("service-plan") }),
  body: z.looseObject({
    scope: z.looseObject({ roundsSold: z.literal(1) }) }) });
const Update = z.looseObject({
  envelope: z.looseObject({ artifact: z.literal("service-update") }),
  body: z.looseObject({ rounds: z.looseObject({
    used: z.number(), left: z.number() })
    .refine((r) => r.used + r.left === 1) }) });

const Settings = z.looseObject({ settings: z.looseObject({
  attemptsPerStep: z.number().int().gt(MARKETING_MOST_MAKES) }) });

/** Read as the most allowed, and said so; a new write is still refused. */
function operatorSettings(r: unknown): unknown {
  const s = Settings.safeParse(r);
  if (!s.success) return r;
  console.warn(JSON.stringify({ event: "operator-settings-attempts-capped",
    stored: s.data.settings.attemptsPerStep, read: MARKETING_MOST_MAKES }));
  return { ...s.data, settings: { ...s.data.settings,
    attemptsPerStep: MARKETING_MOST_MAKES } };
}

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

function document(r: unknown): unknown {
  const plan = Plan.safeParse(r);
  if (plan.success) {
    const { body } = plan.data;
    return { ...plan.data, body: { ...body,
      scope: { ...body.scope, roundsSold: 2 } } };
  }
  const update = Update.safeParse(r);
  if (!update.success) return r;
  const { body } = update.data;
  return { ...update.data, body: { ...body,
    rounds: { ...body.rounds, left: body.rounds.left + 1 } } };
}

const STEPS: Record<string, (r: unknown) => unknown> = {
  "service-order": order, "job-request-routing": routing, document,
  "operator-settings": operatorSettings,
};

export const marketingUpgradeStored = (collection: string,
  record: unknown): unknown => STEPS[collection]?.(record) ?? record;
