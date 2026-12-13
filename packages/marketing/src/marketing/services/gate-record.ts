// What the gate leaves on record for a piece: its status and the
// result of each check, kept under the piece's id (or the action's).
import { z } from "zod";

export const MarketingGateRecord = z.strictObject({
  id: z.string().min(1).max(120),
  client: z.string().min(1).max(120),
  status: z.enum(["released", "held", "left-out"]),
  held: z.string().max(300).optional(),
  clientNote: z.string().max(1000).optional(),
  at: z.string().min(1).max(40),
  records: z.array(z.strictObject({
    check: z.enum(["reader-panel", "arabic-check", "stranger-test"]),
    at: z.string().max(40),
    verdict: z.enum(["passed", "failed", "unsure", "refused",
      "refused-risky"]),
    summary: z.string().max(2000),
  })).max(20),
});
export type MarketingGateRecord = z.infer<typeof MarketingGateRecord>;
