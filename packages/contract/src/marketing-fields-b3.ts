import { z } from "zod";
import { MarketingAgentId } from "./marketing-org";

/** An agent id, or the client: who owns or signs a task. */
export const MarketingParty = z.union([
  MarketingAgentId,
  z.literal("client"),
]);
export type MarketingParty = z.infer<typeof MarketingParty>;

/** The states of a task (task state machine). */
export const MarketingTaskState = z.enum([
  "queued", "in-progress", "in-review", "signed-off", "delivered",
  "blocked", "cancelled",
]);
export type MarketingTaskState = z.infer<typeof MarketingTaskState>;

/** A time of day, HH:MM, Gulf Standard Time. */
export const MarketingTime = z.string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/);

/** A date and time, YYYY-MM-DD HH:MM, Gulf Standard Time. */
export const MarketingStamp = z.string()
  .regex(/^\d{4}-\d{2}-\d{2} ([01]\d|2[0-3]):[0-5]\d$/);

/** A day of the working week, lower case. */
export const MarketingWeekday = z.enum([
  "monday", "tuesday", "wednesday", "thursday", "friday",
  "saturday", "sunday",
]);

/** A traffic-light colour of the status rules. */
export const MarketingColour = z.enum(["green", "amber", "red"]);
