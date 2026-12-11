import { readFileSync } from "node:fs";
import { z } from "zod";

const Avoid = z.object({
  term: z.string().min(1),
  reason: z.string().optional(),
});
const Prefer = z.object({
  from: z.string().min(1),
  to: z.string().min(1),
  reason: z.string().optional(),
});

/** A client's voice guide, as the per-client JSON file holds it. */
export const VoiceSchema = z.object({
  client: z.string().min(1),
  avoid: z.array(Avoid).default([]),
  prefer: z.array(Prefer).default([]),
  noExclamation: z.boolean().default(false),
  noEmoji: z.boolean().default(false),
  maxSentenceWords: z.number().int().min(5).optional(),
  /** Ai-tell rule ids the guide asks for by name, for example
   * `ai-tell-8` for a brand whose voice is excited. */
  allowSigns: z.array(z.string().regex(/^ai-tell-\d+(-[a-z]+)?$/))
    .default([]),
});
export type Voice = z.infer<typeof VoiceSchema>;

export function parseVoice(input: unknown): Voice {
  return VoiceSchema.parse(input);
}

export function loadVoice(path: string): Voice {
  return parseVoice(JSON.parse(readFileSync(path, "utf8")));
}
