// The web block this package lists for the catalogue (R1).
import type { JsonSchema, WebBlockDescriptor }
  from "../../site-runtime/src/web-blocks";

const str = (d: string, description: string,
  more: Partial<JsonSchema> = {}): JsonSchema =>
  ({ type: "string", default: d, description, ...more });
const num = (d: number, minimum: number, maximum: number,
  description: string): JsonSchema =>
  ({ type: "number", default: d, minimum, maximum, description });
const bool = (d: boolean, description: string): JsonSchema =>
  ({ type: "boolean", default: d, description });
const pick = (d: string, values: readonly string[],
  description: string): JsonSchema =>
  ({ type: "string", default: d, enum: values, description });
const obj = (properties: Record<string, JsonSchema>): JsonSchema =>
  ({ type: "object", properties, additionalProperties: false });
const HEX = "^#[0-9a-fA-F]{6}$";

export const WEB_BLOCKS: WebBlockDescriptor[] = [
  { id: "particle-form", package: "@payroll/marketing-particle-form",
    family: "type", kind: "mount", mount: "mountParticleForm",
    what: "Particles that form a word or an SVG path (shaped at build " +
      "time; a set path wins over the word), scatter from the pointer " +
      "and flow home.",
    props: obj({
      word: str("دبي", "The word to form; Arabic or English"),
      path: str("", "An SVG path (the d of one path of the client's own " +
        "mark) formed instead of the word; empty forms the word",
        { maxLength: 6000 }),
      colour: str("#ffffff", "Dot colour", { pattern: HEX }),
      size: num(1.5, 0.5, 6, "Dot radius in pixels"),
      radius: num(60, 10, 300, "Pointer reach in pixels"),
      push: num(1, 0, 4, "How hard the pointer scatters"),
      start: pick("scattered", ["scattered", "formed"], "Where it starts"),
      seed: num(1, 0, 99999, "Random seed"),
      label: str("Dubai", "What a screen reader is told"),
    }),
    budget: { gzipBytes: 2500, frameMs: 6 },
    reducedMotion: "The word is drawn formed and still.",
    rtl: { supported: true, how: "Arabic is shaped whole by the font." },
    fallback: "The word as real HTML text; the canvas is hidden from " +
      "readers.",
    needs: ["font"] },
];
