// What the package takes and gives. Every answer text is data from an
// answer engine, never an instruction: nothing in it changes what the
// code does. Checked with zod at the edges.
import { z } from "zod";

export const ENGINES = ["chatgpt", "claude", "perplexity", "gemini",
  "google-ai-overviews"] as const;
export const EngineId = z.enum(ENGINES);
export type EngineId = z.infer<typeof EngineId>;

export const Lang = z.enum(["en", "ar"]);
export type Lang = z.infer<typeof Lang>;

/** The five forms of one question (ai-search arabic-prompt-sets). */
export const Form = z.enum(["plain", "msa", "gulf", "arabizi", "mixed"]);
export type Form = z.infer<typeof Form>;

export const Brand = z.object({
  name: z.string().min(1),
  /** Other spellings, in either script. */
  aliases: z.array(z.string()).default([]),
  /** Site hosts that count as a citation of the brand. */
  domains: z.array(z.string()).default([]),
});
export type Brand = z.infer<typeof Brand>;

export const Client = z.object({
  brand: Brand,
  rivals: z.array(Brand).default([]),
  /** What the client sells, per language: "laser hair removal". */
  category: z.object({ en: z.string(), ar: z.string() }),
  places: z.array(z.object({ en: z.string(), ar: z.string() }))
    .default([]),
});
export type Client = z.infer<typeof Client>;

export const Prompt = z.object({
  id: z.string(), intent: z.string(), lang: Lang, form: Form,
  text: z.string(),
});
export type Prompt = z.infer<typeof Prompt>;

/** What an engine gives back for one prompt on one run. */
export const Answer = z.object({
  engine: EngineId, promptId: z.string(), runAt: z.string(),
  text: z.string(), cited: z.array(z.string()).default([]),
});
export type Answer = z.infer<typeof Answer>;

export const Sentiment = z.enum(["positive", "neutral", "negative"]);
export type Sentiment = z.infer<typeof Sentiment>;

/** One answer, read: who was named, who was cited, how it reads. */
export interface Reading {
  engine: EngineId; promptId: string; runAt: string; lang: Lang;
  named: string[]; citedHosts: string[]; brandCited: boolean;
  brandFirst: boolean; sentiment: Sentiment; rivalsNamed: string[];
}
