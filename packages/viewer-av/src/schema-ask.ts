// What one structured call asks (LEDGER 4na, 4nb): the parts (frames),
// the question and, where the answer is data, its JSON schema, which
// the model is shown as words and the answer is checked against.
import type { Part } from "./claude";
import type { Schema } from "./schema-check";

export type AskOptions = {
  model: string; parts: Part[]; prompt: string;
  schema?: Schema; system?: string; maxOut: number;
};

/** The question with the shape of the answer, in words. */
export function questionOf(o: AskOptions): string {
  return o.schema === undefined ? o.prompt : `${o.prompt}\n\nReply with `
    + "one JSON object that fits this JSON Schema, and nothing else:\n"
    + JSON.stringify(o.schema);
}

/** The levels of nesting of a schema. */
export function depth(s: Schema): number {
  const kids = [...Object.values(s.properties ?? {}),
    ...(s.items ? [s.items] : []),
    ...(typeof s.additionalProperties === "object"
      ? [s.additionalProperties] : [])];
  return 1 + Math.max(0, ...kids.map(depth));
}
