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
import { EFFECT_IDS } from "./register";

export const WEB_BLOCKS: WebBlockDescriptor[] = [
  { id: "blur-lens-effects", package: "@payroll/marketing-fx-blur-lens",
    family: "layers", kind: "mount", mount: "registerBlurLens",
    what: "Nine blur, glow and lens effects a layer of the stack may " +
      "carry: gaussian, fast, bokeh, progressive, radial, zoom, bloom, " +
      "halation and chromatic aberration.",
    props: obj({
      effect: pick("gaussian-blur", EFFECT_IDS, "Which effect"),
      params: { type: "object", default: {}, additionalProperties: true,
        description: "The effect's controls; see controlsOf for ranges" },
    }),
    budget: { gzipBytes: 6000, frameMs: 8 },
    reducedMotion: "The effect is static; its controls do not animate.",
    rtl: { supported: true, how: "Centres are mirrored by the page." },
    fallback: "The unblurred layer, or a CSS filter blur, as a still.",
    needs: ["picture"] },
];
