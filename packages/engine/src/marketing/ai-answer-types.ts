import { MARKETING_RUNAWAY_CHARS, MARKETING_RUNAWAY_ITEMS }
  from "@payroll/contract";
// AI-answer check: shapes. The method (a fixed prompt set per client,
// run on the same products, answers read for the brand, its place,
// rivals and sources, reported as ranges, English and Arabic apart)
// is skills/ai-search/measurement.md, read 2026-12-10. Nothing here
// calls a model: the caller passes in a function that does.
import { z } from "zod";

export const MARKETING_AI_ANSWER_LANGUAGES = ["en", "ar"] as const;
export type MarketingAiAnswerLanguage =
  (typeof MARKETING_AI_ANSWER_LANGUAGES)[number];

const text = z.string().trim().min(1).max(MARKETING_RUNAWAY_CHARS);

/** One prompt of the fixed set. */
export const MarketingAiPrompt = z.object({
  id: z.string().regex(/^[a-z0-9][a-z0-9-]{0,39}$/),
  language: z.enum(MARKETING_AI_ANSWER_LANGUAGES),
  kind: z.enum(["category", "comparison", "best-of", "brand",
    "price-hours"]),
  text,
}).strict();
export type MarketingAiPrompt = z.infer<typeof MarketingAiPrompt>;

/** The client's names: its brand (every written form, both scripts),
 * the rivals it named, and the domains that count as its own. */
export const MarketingAiAnswerClient = z.object({
  brand: z.array(text).min(1).max(MARKETING_RUNAWAY_ITEMS),
  competitors: z.array(z.object({
    name: text,
    aliases: z.array(text).max(MARKETING_RUNAWAY_ITEMS).default([]),
  }).strict()).max(MARKETING_RUNAWAY_ITEMS).default([]),
  ownDomains: z.array(z.string().trim().toLowerCase()
    .regex(/^[a-z0-9.-]+\.[a-z]{2,}$/))
      .max(MARKETING_RUNAWAY_ITEMS).default([]),
}).strict();
export type MarketingAiAnswerClient =
  z.infer<typeof MarketingAiAnswerClient>;

/** What the passed-in caller gives back for one prompt. `sources` is
 * the product's own citation list, when it shows one. */
export type MarketingAiCallerReply = {
  answer: string;
  sources?: readonly string[];
  productVersion?: string;
};

/** The model caller the host passes in. */
export type MarketingAiCaller = (req: {
  product: string; prompt: MarketingAiPrompt; run: number;
}) => Promise<MarketingAiCallerReply>;

/** One cited source, with the domain it points at. */
export type MarketingAiSource = { url: string; domain: string;
  own: boolean };

/** What one answer shows. `position` is 1 for the first brand named
 * in the answer, counting the client and the rivals together; null
 * when the client is not named. */
export type MarketingAiRead = {
  named: boolean;
  position: number | null;
  brandsNamed: number;
  competitors: string[];
  sources: MarketingAiSource[];
  ownCited: boolean;
};

/** One recorded run of one prompt on one product. */
export type MarketingAiRecord = {
  promptId: string;
  language: MarketingAiAnswerLanguage;
  product: string;
  run: number;
  date: string;
  productVersion?: string;
  failed?: string;
  read?: MarketingAiRead;
};

/** Why a step was refused. */
export const MARKETING_AI_ANSWER_CODES = [
  "invalid-input", "bad-prompt-set", "bad-client", "bad-date",
  "no-products", "bad-runs",
] as const;
export type MarketingAiAnswerCode =
  (typeof MARKETING_AI_ANSWER_CODES)[number];
