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
  { id: "cloth-layer", package: "@payroll/marketing-cloth-layer",
    family: "pictures", kind: "mount", mount: "mountCloth",
    what: "A banner, photo or video frame hung as cloth that falls, " +
      "leans in the wind and folds under the pointer.",
    props: obj({
      cols: num(24, 4, 64, "Grid columns"),
      rows: num(16, 4, 64, "Grid rows"),
      pins: pick("top", ["corners", "top", "sides", "none"],
        "Which points are held"),
      gravity: num(9, 0, 40, "Downward pull"),
      slack: num(0.1, 0, 1, "How far held points draw in"),
      damping: num(0.98, 0.5, 1, "Speed kept each step"),
    }),
    budget: { gzipBytes: 6000, frameMs: 10 },
    reducedMotion: "The sheet is settled once and drawn still.",
    rtl: { supported: true, how: "No text of its own; the picture is " +
      "placed as given." },
    fallback: "The flat <img> in the box.",
    needs: ["picture"] },
];
