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
import { PRESET_IDS } from "./presets";

export const WEB_BLOCKS: WebBlockDescriptor[] = [
  { id: "text-preset", package: "@payroll/marketing-text-presets",
    family: "type", kind: "markup", mount: "textPiece",
    what: "Twenty named per-glyph headline presets, ten in and ten out, " +
      "returned as page CSS and markup.",
    props: obj({
      text: str("Dubai", "The headline"),
      preset: pick("rise-in", PRESET_IDS, "Which preset"),
      start: num(0.25, 0, 10, "Seconds before it begins"),
    }),
    budget: { gzipBytes: 1000 },
    reducedMotion: "The finished headline shows; no animation runs.",
    rtl: { supported: true, how: "Glyph order and travel flip; cursive " +
      "text moves whole." },
    fallback: "The headline as plain HTML text, fully visible.",
    needs: ["none"] },
];
