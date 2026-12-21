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
// Kept equal to STYLISE_IDS in index.ts by this package's test.
const STYLISE_IDS = ["guilloche", "recursive-grid", "mondrian",
  "tracking", "pixel-stretch"];

export const WEB_BLOCKS: WebBlockDescriptor[] = [
  { id: "stylise-picture", package: "@payroll/marketing-effects-stylise",
    family: "pictures", kind: "bake", mount: "stylise",
    what: "Turns a picture into a guilloche, recursive grid, Mondrian, " +
      "tracking-marker or pixel-stretch picture and an editable SVG.",
    props: obj({
      effect: pick("guilloche", STYLISE_IDS, "Which picture effect"),
      options: { type: "object", default: {}, additionalProperties: true,
        description: "The effect's own options" },
    }),
    budget: { gzipBytes: 64500 },
    reducedMotion: "The result is a still picture; nothing moves.",
    rtl: { supported: true, how: "Marker labels follow the page " +
      "direction." },
    fallback: "The baked SVG or picture is the page content itself.",
    needs: ["picture"] },
];
