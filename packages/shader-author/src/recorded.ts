// The recorded stand-in for the model port (no Anthropic key before
// launch): replies written in advance, answered by brief and attempt.
// It tests the path, not the model's taste.
import type { ShaderModel } from "./types";

export type Recordings = Record<string, string[]>;

export function recordedModel(table: Recordings): ShaderModel {
  return async ({ briefId, attempt }) => {
    const reply = table[briefId]?.[attempt - 1];
    if (reply === undefined) throw new Error(
      `no recorded reply for ${briefId}, attempt ${attempt}`);
    return reply;
  };
}
