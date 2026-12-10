// The request body of one structured call to the Interactions API.
// Pages read on 2026-12-10 (Google's own):
//   https://ai.google.dev/gemini-api/docs/interactions
//   https://ai.google.dev/gemini-api/docs/structured-output
// Said there: `response_format` is {type: "text", mime_type:
// "application/json", schema}; `system_instruction` and
// `generation_config` apply to the one interaction only, so they are
// sent each time; `store: false` keeps the interaction from being
// kept (the paid tier keeps stored ones 55 days). Very large or deeply
// nested schemas are refused with 400 INVALID_ARGUMENT.
import type { Schema } from "./schema-check";

export type AskOptions = {
  model: string; parts: object[]; prompt: string;
  schema?: Schema; system?: string; thinking: string; maxOut: number;
  /** Ask the provider not to keep the interaction. Default true. */
  noStore?: boolean;
};

/** The `response_format` field for a schema. */
export function responseFormat(schema: Schema): object {
  return { type: "text", mime_type: "application/json", schema };
}

/** The JSON body: the parts, then the prompt, with the optional
 * system instruction and response format. */
export function askBody(o: AskOptions): string {
  return JSON.stringify({
    model: o.model,
    input: [...o.parts, { type: "text", text: o.prompt }],
    ...(o.system ? { system_instruction: o.system } : {}),
    ...(o.schema ? { response_format: responseFormat(o.schema) } : {}),
    generation_config: { thinking_level: o.thinking,
      max_output_tokens: o.maxOut },
    ...(o.noStore === false ? {} : { store: false }),
  });
}

/** The levels of nesting of a schema, to refuse one the
 * provider would likely reject before any call is paid for. */
export function depth(s: Schema): number {
  const kids = [...Object.values(s.properties ?? {}),
    ...(s.items ? [s.items] : []),
    ...(typeof s.additionalProperties === "object"
      ? [s.additionalProperties] : [])];
  return 1 + Math.max(0, ...kids.map(depth));
}
