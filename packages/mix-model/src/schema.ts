// What goes in and what comes out of the mix model job. The input
// follows the ad-report `DailySpend` row (date, network, spend) so a
// join of those rows can be passed straight in; it is defined here
// because that package is not yet on the base branch.
import { z } from "zod";

const Day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export const SpendRow = z.object({
  date: Day,
  /** The ad network or channel name; rows for one day are summed. */
  network: z.string().min(1).max(60),
  spend: z.number().nonnegative(),
});
export type SpendRow = z.infer<typeof SpendRow>;

export const RevenueRow = z.object({
  date: Day,
  revenue: z.number().nonnegative(),
});
export type RevenueRow = z.infer<typeof RevenueRow>;

export const MixInput = z.object({
  spend: z.array(SpendRow).min(1),
  revenue: z.array(RevenueRow).min(1),
  currency: z.string().regex(/^[A-Z]{3}$/).default("AED"),
});
export type MixInput = z.input<typeof MixInput>;

/** A number with the middle of the estimate and a 90 per cent range. */
export const Band = z.object({
  mean: z.number(), lo: z.number(), hi: z.number(),
});
export type Band = z.infer<typeof Band>;

export const ChannelResult = z.object({
  channel: z.string(),
  spend: z.number(),
  contribution: Band,
  roas: Band,
  shareOfRevenue: Band,
  adstockAlpha: Band,
});

export const Trust = z.object({
  level: z.enum(["usable", "do_not_trust"]),
  reasons: z.array(z.string()).min(1),
});

export const Reallocation = z.object({
  action: z.enum(["shift", "hold"]),
  days: z.number(),
  boundsNote: z.array(z.string()),
  carryOverNote: z.array(z.string()),
  current: z.record(z.string(), z.number()),
  suggested: z.record(z.string(), z.number()),
  expectedGain: Band,
  probabilityOfGain: z.number().min(0).max(1),
  marginalRoas: z.record(z.string(), Band),
});

export const MixOutput = z.object({
  version: z.literal(1),
  currency: z.string(),
  days: z.number(),
  weeks: z.number(),
  revenue: z.number(),
  trust: Trust,
  fit: z.object({ rhatMax: z.number(), divergences: z.number() }),
  baseline: z.object({ contribution: Band }),
  channels: z.array(ChannelResult).min(1),
  reallocation: Reallocation,
  method: z.array(z.string()),
});
export type MixOutput = z.infer<typeof MixOutput>;
