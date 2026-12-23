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
import { EXTRA_SHADERS } from "./shaders";

const ids = EXTRA_SHADERS.map((s) => s.id);

export const WEB_BLOCKS: WebBlockDescriptor[] = [
  { id: "shader-extra", package: "@payroll/marketing-shader-extra",
    family: "shaders", kind: "mount", mount: "extraMountShader",
    what: "Full-frame WebGL2 shaders: metaballs, colour panels, dot " +
      "orbits, a pulsing border and faceted smoke; or, with design, any " +
      "design of the library's editor (ids from the picker).",
    props: obj({
      shader: pick(ids[0] ?? "", ids, "Which extra shader"),
      speed: num(1, 0, 4, "Animation speed"),
      scale: num(1, 0.25, 4, "Pattern scale"),
      intensity: num(1, 0, 2, "Brightness of the effect"),
      maxDpr: num(1.5, 1, 3, "Ceiling on device pixels per CSS pixel"),
      colour1: str("#2b3fff", "Second palette colour", { pattern: HEX }),
      colour2: str("#7d8cff", "Third palette colour", { pattern: HEX }),
      design: str("", "A design id from the picker (look.<id>); when set, " +
        "shader, scale and intensity are not used",
      { pattern: "^[a-z0-9-]*$" }),
      textSide: pick("auto", ["auto", "left", "right"], "Designs: the calm " +
        "side for the words; auto follows the page's direction"),
      calm: num(0.7, 0, 1, "Designs: how calm it is kept behind the words"),
    }),
    budget: { gzipBytes: 36500, frameMs: 8 },
    reducedMotion: "One still frame (the shader's own still time).",
    rtl: { supported: true, how: "No text; the picture is direction free." },
    fallback: "A CSS gradient or SVG still of the same palette in the box.",
    needs: ["none"] },
];
