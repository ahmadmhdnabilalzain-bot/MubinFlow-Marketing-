// The web block this package lists for the catalogue (R1).
import type { JsonSchema, WebBlockDescriptor }
  from "../../site-runtime/src/web-blocks";

const pick = (d: string, values: readonly string[],
  description: string): JsonSchema =>
  ({ type: "string", default: d, enum: values, description });
const obj = (properties: Record<string, JsonSchema>): JsonSchema =>
  ({ type: "object", properties, additionalProperties: false });
// Kept equal to STYLISE_IDS in index.ts by this package's test.
const STYLISE_IDS = ["guilloche", "recursive-grid", "mondrian",
  "tracking", "pixel-stretch"];

export const WEB_BLOCKS: WebBlockDescriptor[] = [
  { id: "stylise-picture", package: "@payroll/marketing-effects-stylise",
    family: "pictures", kind: "bake", mount: "stylise",
    what: "Turns a picture into a stylised picture (the effect prop) " +
      "and an editable SVG.",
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
