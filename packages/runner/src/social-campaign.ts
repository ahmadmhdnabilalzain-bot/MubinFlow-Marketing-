// The idea a social piece carries (LEDGER 4zb), as the writer's tool
// asks for it and as its answer is read. What makes it a good idea is
// checked in words by tools/lib/social-idea.mjs, never by the shape.
import { z } from "zod";

const str = { type: "string" };
/** The tool's field, so the writer fills parts and not a paragraph. */
export const CAMPAIGN = { type: "object", required: ["idea", "scene",
  "things", "question"], description: "The idea of the piece: it starts "
  + "from the buyer, in a real moment of their working day.",
  properties: { idea: str,
  because: str, from: str, buyer: str, today: str, difference: { type:
    "string", description: "One line of the brief's positioning."
    + "difference, copied word for word." },
  opens: { type: "object", required: ["who", "at"], properties: {
    who: str, at: str }, description: "Who is on the cover (buyer, team "
    + "or customer) and where (workplace or the place)." },
  scene: { type: "object", required: ["who",
    "moment", "trouble"], properties: { who: str, moment: str,
    trouble: str } }, things: { type: "array", items: { type: "object",
    required: ["thing", "why"], properties: { thing: str, why: str } } },
  question: str, passedOver: { type: "array", items: str } } };

const read = (x: unknown) => {
  if (typeof x !== "string") return x;
  // an object sent as text is read; plain words are the idea itself
  try {
    const v: unknown = JSON.parse(x);
    return v && typeof v === "object" ? v : { idea: x };
  } catch { return { idea: x }; }
};
export const Campaign = z.preprocess(read,
  z.record(z.string(), z.unknown())).optional();
