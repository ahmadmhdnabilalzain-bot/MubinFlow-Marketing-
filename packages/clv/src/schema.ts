// What goes in and what comes out of the lifetime value job.
import { z } from "zod";

const Day = z.string().regex(/^\d{4}-\d{2}-\d{2}/);

export const Transaction = z.object({
  /** An id from the client's shop or CRM. Never an email or phone. */
  customerId: z.string().min(1).max(80),
  date: Day,
  /** Order value. Zero or negative rows (refunds) are left out. */
  amount: z.number(),
});
export type Transaction = z.infer<typeof Transaction>;

export const ClvInput = z.object({
  transactions: z.array(Transaction).min(1),
  currency: z.string().regex(/^[A-Z]{3}$/).default("AED"),
  /** How far ahead to look. 28 to 730 days. */
  horizonDays: z.number().int().min(28).max(730).default(365),
});
export type ClvInput = z.input<typeof ClvInput>;

/** A number with the middle of the estimate and a 90 per cent range. */
export const Band = z.object({
  mean: z.number(), lo: z.number(), hi: z.number(),
});
export type Band = z.infer<typeof Band>;

export const Trust = z.object({
  level: z.enum(["usable", "do_not_trust"]),
  reasons: z.array(z.string()).min(1),
});

export const CustomerRow = z.object({
  customerId: z.string(),
  segment: z.string(),
  /** Orders after the first. */
  frequency: z.number(),
  daysSinceLast: z.number(),
  probabilityAlive: z.number().min(0).max(1),
  expectedPurchases: z.number(),
  clv: Band,
});
export type CustomerRow = z.infer<typeof CustomerRow>;

export const SegmentRow = z.object({
  segment: z.string(),
  customers: z.number(),
  share: z.number().min(0).max(1),
  meanClv: z.number(),
  meanProbabilityAlive: z.number().min(0).max(1),
});
export type SegmentRow = z.infer<typeof SegmentRow>;

export const ClvOutput = z.object({
  version: z.literal(1),
  currency: z.string(),
  horizonDays: z.number(),
  horizonWeeks: z.number(),
  history: z.object({
    customers: z.number(),
    repeatCustomers: z.number(),
    weeks: z.number(),
    revenue: z.number(),
    ignoredRows: z.number(),
  }),
  trust: Trust,
  fit: z.object({ rhatMax: z.number(), divergences: z.number() }),
  orderValue: Band,
  totals: z.object({
    expectedPurchases: Band,
    meanProbabilityAlive: Band,
    clv: Band,
    clvPerCustomer: Band,
  }),
  segments: z.array(SegmentRow),
  customers: z.array(CustomerRow),
  method: z.array(z.string()),
});
export type ClvOutput = z.infer<typeof ClvOutput>;
