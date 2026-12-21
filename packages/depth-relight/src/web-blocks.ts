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
  { id: "depth-relight", package: "@payroll/marketing-depth-relight",
    family: "pictures", kind: "mount", mount: "mountRelight",
    what: "Gives a flat photo depth: pointer depth shift, point and window " +
      "light and shadows cast from a depth map.",
    props: obj({
      heightScale: num(0.08, 0, 0.5, "Relief height in picture widths"),
      strength: num(0.03, 0, 0.2,
        "Depth shift at full pointer, in picture widths"),
      focus: num(0.5, 0, 1, "Depth that stays still when the pointer moves"),
      bump: num(1, 0, 4, "Multiplies the slopes the normals use"),
      reach: num(0.2, 0, 1, "How far a shadow ray looks"),
      soft: num(0.5, 0, 1, "Softness of a shadow edge"),
    }),
    budget: { gzipBytes: 5000, frameMs: 8 },
    reducedMotion: "One lit still; the pointer does not move the light.",
    rtl: { supported: true, how: "No text; the pointer works either way." },
    fallback: "The flat <img> photo in the box.",
    needs: ["picture"] },
];
