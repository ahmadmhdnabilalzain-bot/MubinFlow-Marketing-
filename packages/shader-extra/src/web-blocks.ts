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
import { DRAWN_SHADERS } from "../../../tools/lib/own-pieces.mjs";

const ids = EXTRA_SHADERS.map((s) => s.id)
  .filter((id) => !DRAWN_SHADERS.includes(id));

export const WEB_BLOCKS: WebBlockDescriptor[] = [
  { id: "shader-extra", package: "@payroll/marketing-shader-extra",
    family: "shaders", kind: "mount", mount: "extraMountShader",
    what: "Full-frame WebGL2 shaders: colour panels, dot orbits and a " +
      "pulsing border.",
    props: obj({
      shader: pick(ids[0] ?? "", ids, "Which extra shader"),
      speed: num(1, 0, 4, "Animation speed"),
      scale: num(1, 0.25, 4, "Pattern scale"),
      intensity: num(1, 0, 2, "Brightness of the effect"),
      maxDpr: num(1.5, 1, 3, "Ceiling on device pixels per CSS pixel"),
      colour1: str("#2b3fff", "Second palette colour", { pattern: HEX }),
      colour2: str("#7d8cff", "Third palette colour", { pattern: HEX }),
    }),
    budget: { gzipBytes: 36500, frameMs: 8 },
    reducedMotion: "One still frame (the shader's own still time).",
    rtl: { supported: true, how: "No text; the picture is direction free." },
    fallback: "A CSS gradient or SVG still of the same palette in the box.",
    needs: ["none"] },
];
