// A creator record and its scoring inputs (CB49). A permit is named
// by its record id only: the rights records are another unit's.
import { z } from "zod";

const Id = z.string().min(1).max(120);

export const CreatorResult = z.object({
  campaign: Id,
  spend: z.number().min(0),
  reach: z.number().int().min(0),
  conversions: z.number().int().min(0),
  at: z.string().min(10),
}).strict();
export type CreatorResult = z.infer<typeof CreatorResult>;

export const CreatorRecord = z.object({
  id: Id,
  client: Id,
  name: z.string().min(1).max(200),
  handle: z.string().min(1).max(100),
  platform: z.enum(["instagram", "tiktok", "youtube", "snapchat",
    "linkedin", "x", "other"]),
  language: z.array(z.string().min(2).max(8)).min(1),
  niches: z.array(z.string().min(1)).min(1),
  followers: z.number().int().min(0),
  /** Share of the audience in the UAE, 0 to 1. */
  audienceUae: z.number().min(0).max(1),
  /** Engagement per post over followers, 0 to 1. */
  engagement: z.number().min(0).max(1),
  results: z.array(CreatorResult).default([]),
  /** The id of a permit record; none means no permit. */
  permit: Id.optional(),
}).strict();
export type CreatorRecord = z.infer<typeof CreatorRecord>;

/** What the brief asks of a creator. */
export const CreatorBrief = z.object({
  niches: z.array(z.string().min(1)).min(1),
  language: z.array(z.string().min(2).max(8)).min(1),
  platform: CreatorRecord.shape.platform.optional(),
  /** Cost per conversion the client can bear; optional. */
  targetCpa: z.number().positive().optional(),
}).strict();
export type CreatorBrief = z.infer<typeof CreatorBrief>;

/** A permit's state as the host reads it by id. */
export type PermitState = "valid" | "expired" | "missing" | "unknown";
export type PermitLookup = (id: string) => PermitState;

export type CreatorScore = {
  fit: number; audience: number; results: number;
  /** Null until a permit is valid: a score never hides that. */
  permit: PermitState; total: number;
  usable: boolean; why: string[];
};

export const CREATOR_WEIGHTS = {
  fit: 0.35, audience: 0.3, results: 0.35,
} as const;

