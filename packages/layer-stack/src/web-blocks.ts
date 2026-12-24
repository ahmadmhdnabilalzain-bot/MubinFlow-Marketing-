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
import { BLEND_MODES } from "./types";

const PKG = "@payroll/marketing-layer-stack";

export const WEB_BLOCKS: WebBlockDescriptor[] = [
  { id: "layer-stack", package: PKG, family: "layers", kind: "mount",
    mount: "mountStack",
    what: "Layers of picture, video, landscape, text or colour laid over " +
      "one canvas with blend modes, masks and effect passes.",
    props: obj({
      width: num(1280, 64, 4096, "Canvas width in pixels"),
      height: num(720, 64, 4096, "Canvas height in pixels"),
      layers: { type: "array", minItems: 1, maxItems: 16,
        description: "Bottom to top; effects come from fx blocks",
        default: [{ id: "base", kind: "solid", colour: "#10151c",
          blend: "normal", opacity: 1 }],
        items: obj({
          id: str("layer", "Unique layer name"),
          kind: pick("solid", ["image", "video", "text", "solid", "scene"],
            "What the layer holds"),
          colour: str("#10151c", "Fill for a solid", { pattern: HEX }),
          scene: pick("env-scene", ["env-scene"],
            "For a scene layer: the landscape drawn in the same mount"),
          family: pick("sky", ["sky", "coast", "dunes", "terrain"],
            "Scene layer: which world"),
          effect: str("", "An effect id applied to this layer, such as " +
            "gaussian-blur or bloom; empty for none"),
          blend: pick("normal", BLEND_MODES, "Blend mode"),
          opacity: num(1, 0, 1, "Layer opacity"),
        }) },
    }),
    budget: { gzipBytes: 9000, frameMs: 8 },
    reducedMotion: "One composed still; animated effects hold a frame.",
    rtl: { supported: true, how: "Text layers shape Arabic by the font." },
    fallback: "A flat <img> of the composed still under the canvas.",
    needs: ["picture"] },
];
