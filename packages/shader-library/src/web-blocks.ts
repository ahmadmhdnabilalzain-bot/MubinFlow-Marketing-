// The web blocks this package lists for the catalogue (R1): one per
// shader family, and the scene variables that drive any shader.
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
import { MARKETING_SHADERS } from "./shaders";
import { MARKETING_SHADER_LOOKS } from "./named-looks";
import { POINTER_MODES } from "./pointer";
import { DRAWN_SHADERS } from "../../../tools/lib/own-pieces.mjs";

const PKG = "@payroll/marketing-shader-library";
const FAMILIES = [...new Set(MARKETING_SHADERS.map((s) => s.family))];

const family = (f: string): WebBlockDescriptor => {
  const ids = MARKETING_SHADERS.filter((s) => s.family === f)
    .map((s) => s.id).filter((id) => !DRAWN_SHADERS.includes(id));
  const looks = MARKETING_SHADER_LOOKS.filter((l) => ids.includes(l.shader))
    .map((l) => l.id);
  return {
    id: `shader-${f}`, package: PKG, family: "shaders", kind: "mount",
    mount: "marketingMountShader",
    what: `A full-frame WebGL2 ${f} shader.`,
    props: obj({
      shader: pick(ids[0] ?? "", ids, `Which ${f} shader`),
      speed: num(1, 0, 4, "Animation speed"),
      scale: num(1, 0.25, 4, "Pattern scale"),
      intensity: num(1, 0, 2, "Brightness of the effect"),
      maxDpr: num(1.5, 1, 3, "Ceiling on device pixels per CSS pixel"),
      pointer: pick("off", POINTER_MODES, "Lean toward the visitor's "
        + "pointer: follow it while it is over the block, or hold its "
        + "last place; a touch tap leans for a moment. Fits a hero "
        + "or a card with a shader behind its words; the still frame "
        + "never moves"),
      colour1: str("#3a2f6b", "Second palette colour", { pattern: HEX }),
      colour2: str("#d9822b", "Third palette colour", { pattern: HEX }),
      ...(looks.length ? { look: pick("", ["", ...looks], "A named look "
        + "of the shader (its palette and slider); it wins over colours")
      } : {}),
    }),
    budget: { gzipBytes: 31000, frameMs: 8 },
    reducedMotion: "One still frame (the shader's own still time); " +
      "the pointer is not read.",
    rtl: { supported: true, how: "No text; the picture is direction free." },
    fallback: "A CSS gradient or SVG still of the same palette in the box.",
    needs: [f === "ripples" ? "picture" : "none"],
  };
};

export const WEB_BLOCKS: WebBlockDescriptor[] = [
  ...FAMILIES.map(family),
  { id: "scene-variables", package: PKG, family: "shaders", kind: "mount",
    mount: "createSceneVariables",
    what: "Named number, colour and switch variables with variants " +
      "that drive a shader block from a page control, a clock or " +
      "the microphone.",
    props: obj({
      variant: str("", "Name of the variant to start on"),
      variants: { type: "array", maxItems: 8, default: [],
        description: "Named sets of values; a button with "
          + "data-mf-variant=\"name\" in the mount switches to one",
        items: obj({ name: str("night", "Variant name"),
          set: { type: "array", minItems: 1, maxItems: 16,
            default: [{ variable: "glow", value: "1" }],
            description: "Variables it sets: a number, #rrggbb or "
              + "true or false, as text",
            items: obj({ variable: str("glow", "Variable it sets"),
              value: str("1", "The value, as text") }) } }) },
      drives: str("", "The id of a shader block on the page whose "
        + "settings the variables move, such as shader-aurora"),
      map: { type: "array", maxItems: 8, default: [],
        description: "Which variable moves which shader setting",
        items: obj({ variable: str("glow", "Variable name"),
          setting: pick("intensity", ["speed", "scale", "intensity",
            "colour0", "colour1", "colour2", "colour3", "colour4"],
            "Shader setting it moves") }) },
      source: pick("none", ["none", "clock", "audio"], "What moves "
        + "sourceVariable by itself: a clock, or the visitor's "
        + "microphone through a button the visitor presses"),
      sourceVariable: str("", "The number variable the source moves"),
      period: num(8, 1, 120, "Clock: seconds for one sweep up and "
        + "back"),
      variables: { type: "array", minItems: 1, maxItems: 16,
        description: "The variable list",
        default: [{ name: "glow", kind: "number", min: 0, max: 1.5,
          default: 0.8 }],
        items: obj({
          name: str("glow", "Variable name"),
          kind: pick("number", ["number", "colour", "boolean"], "Type"),
          min: num(0, -1000, 1000, "Lowest value of a number"),
          max: num(1, -1000, 1000, "Highest value of a number"),
          default: num(0, -1000, 1000, "Starting value"),
          colour: str("#ffffff", "Starting value of a colour",
            { pattern: HEX }),
        }) },
    }),
    budget: { gzipBytes: 1000 },
    reducedMotion: "Values apply once; a clock binding stays at zero " +
      "and the microphone toggle stays off.",
    rtl: { supported: true, how: "No text; variables are values only." },
    fallback: "The shader's CSS still; variables change nothing without " +
      "script.",
    needs: ["none"] },
];
