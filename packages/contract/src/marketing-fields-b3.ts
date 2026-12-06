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

/** A traffic-light colour of the status rules. */
export const MarketingColour = z.enum(["green", "amber", "red"]);
