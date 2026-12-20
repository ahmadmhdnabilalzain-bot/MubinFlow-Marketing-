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
import { SOLID_CONTROLS } from "./settings";

const control = (c: (typeof SOLID_CONTROLS)[number]): JsonSchema => {
  const description = `The ${c.key} setting`;
  if (c.kind === "choice") return pick(c.default, c.options, description);
  if (c.kind === "colour") return str(c.default, description,
    { pattern: HEX });
  if (c.kind === "toggle") return bool(c.default, description);
  return num(c.default, c.min, c.max, description);
};

export const WEB_BLOCKS: WebBlockDescriptor[] = [
  { id: "sdf-solid", package: "@payroll/marketing-sdf-solids",
    family: "scene", kind: "mount", mount: "solidRenderer",
    what: "A raymarched 3D solid in clay, lacquer, metal, glass or " +
      "matcap, drawn in one WebGL2 shader over the page picture.",
    props: obj(Object.fromEntries(SOLID_CONTROLS.map((c) =>
      [c.key, control(c)]))),
    budget: { gzipBytes: 6000, frameMs: 12 },
    reducedMotion: "One still frame at the resting spin.",
    rtl: { supported: true, how: "No text; the shape is symmetric." },
    fallback: "A CSS gradient or SVG still of the same palette.",
    needs: ["picture"] },
];
