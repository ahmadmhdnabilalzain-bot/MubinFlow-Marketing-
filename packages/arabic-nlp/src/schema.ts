// What goes in and out of the Arabic comment job.
import { z } from "zod";

export const Comment = z.object({
  id: z.string().min(1).max(80),
  text: z.string().min(1).max(5000),
});
export type Comment = z.infer<typeof Comment>;

export const Input = z.object({
  comments: z.array(Comment).min(1).max(5000),
});
export type Input = z.input<typeof Input>;

export const Route = z.enum([
  "gulf", "iraq", "levant", "egypt", "sudan", "maghreb", "yemen",
  "msa", "unsure",
]);
export type Route = z.infer<typeof Route>;

export const Result = z.object({
  id: z.string(),
  tokens: z.array(z.string()),
  dialect: z.object({
    /** The nearest MADAR-26 city: a hint, not a place of origin. */
    city: z.string(),
    route: Route,
    /** Share of the winning region, 0 to 1. */
    confidence: z.number().min(0).max(1),
  }),
  sentiment: z.object({
    label: z.enum(["positive", "negative", "neutral"]),
    confidence: z.number().min(0).max(1),
    /** False for short text or a low score: do not act on it alone. */
    reliable: z.boolean(),
  }),
  notes: z.array(z.string()),
});
export type Result = z.infer<typeof Result>;

export const Output = z.object({
  version: z.literal(1),
  count: z.number(),
  results: z.array(Result),
  /** What the models cannot do, to show beside any report. */
  limits: z.array(z.string()).min(1),
});
export type Output = z.infer<typeof Output>;
