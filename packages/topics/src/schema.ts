import { z } from "zod";

export const Item = z.object({
  text: z.string().min(1),
  volume: z.number().nonnegative().optional(),
});

export const ClusterInput = z.object({
  items: z.array(Item),
  /** Ask for this many topics; left out, the job picks. */
  topics: z.number().int().min(2).optional(),
});

export const CommentInput = z.object({
  items: z.array(z.object({
    text: z.string().min(1),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}/),
  })),
  topics: z.number().int().min(2).optional(),
});

export const DupeInput = z.object({
  pages: z.array(z.object({ url: z.string(), text: z.string() })),
  rankings: z.array(z.object({
    keyword: z.string(), url: z.string(),
    position: z.number().positive(),
  })).default([]),
  /** Estimated word-shingle overlap that counts as a duplicate. */
  threshold: z.number().min(0.3).max(1).default(0.8),
  /** Word overlap that makes two keywords one search intent. */
  keyword_overlap: z.number().min(0.3).max(1).default(0.6),
});

const Trust = z.object({
  verdict: z.enum(["ok", "caution"]),
  reasons: z.array(z.string()),
});

const Topic = z.object({
  id: z.number().int(),
  label: z.string(),
  terms: z.array(z.string()),
  size: z.number().int(),
  items: z.array(z.number().int()),
  volume: z.number(),
  representative: z.string(),
});

export const ClusterOutput = z.object({
  task: z.literal("cluster"),
  embedder: z.string(),
  items: z.number().int(),
  trust: Trust,
  topics: z.array(Topic),
  outliers: z.array(z.number().int()),
  map: z.array(z.object({
    label: z.string(), topics: z.array(z.number().int()),
  })),
});

export const CommentOutput = z.object({
  task: z.literal("comments"),
  embedder: z.string(),
  items: z.number().int(),
  trust: Trust,
  topics: z.array(Topic),
  months: z.array(z.object({
    month: z.string(),
    total: z.number().int(),
    topics: z.array(z.object({
      topic: z.number().int(), count: z.number().int(),
      share: z.number(), change: z.number().int(), new: z.boolean(),
    })),
  })),
});

export const DupeOutput = z.object({
  task: z.literal("dupes"),
  pages: z.number().int(),
  threshold: z.number(),
  near_duplicates: z.array(z.object({
    urls: z.array(z.string()), similarity: z.number(),
  })),
  cannibalised: z.array(z.object({
    keywords: z.array(z.string()),
    pages: z.array(z.object({
      url: z.string(), best_position: z.number(),
    })),
  })),
});

export type ClusterInput = z.input<typeof ClusterInput>;
export type CommentInput = z.input<typeof CommentInput>;
export type DupeInput = z.input<typeof DupeInput>;
export type ClusterOutput = z.infer<typeof ClusterOutput>;
export type CommentOutput = z.infer<typeof CommentOutput>;
export type DupeOutput = z.infer<typeof DupeOutput>;
