// The web block this package lists for the catalogue (R1).
import type { JsonSchema, WebBlockDescriptor }
  from "../../site-runtime/src/web-blocks";
import { MARKETING_STILL_FRAMES } from "./still";
import { MARKETING_MODELS } from "./models/index";
import { MARKETING_POSES } from "./poses";

const str = (d: string, description: string,
  more: Partial<JsonSchema> = {}): JsonSchema =>
  ({ type: "string", default: d, description, ...more });
const num = (d: number, minimum: number, maximum: number,
  description: string): JsonSchema =>
  ({ type: "number", default: d, minimum, maximum, description });
const pick = (d: string, values: readonly string[],
  description: string): JsonSchema =>
  ({ type: "string", default: d, enum: values, description });
const obj = (properties: Record<string, JsonSchema>): JsonSchema =>
  ({ type: "object", properties, additionalProperties: false });

export const MARKETING_WEB_BLOCKS: WebBlockDescriptor[] = [
  { id: "mockup-still", package: "@payroll/marketing-mockup-studio",
    family: "pictures", kind: "bake", mount: "marketingStill",
    what: "The client's own picture printed on a posed, lit mockup " +
      "(a box, a bag, a phone, a shirt and 42 more) and written as " +
      "a PNG.",
    props: obj({
      recipe: pick("device", MARKETING_MODELS.map((m) => m.id),
        "One of the 42 mockup recipes; a recipe outside them is refused"),
      design: str("design.png", "The picture to print on it; must be " +
        "a file of the order (png, jpg or webp)"),
      pose: pick(MARKETING_MODELS[0]!.poses[0]!,
        Object.keys(MARKETING_POSES), "The pose; the recipe must " +
        "offer it or it is refused"),
      frame: pick("4:5", MARKETING_STILL_FRAMES, "Shape of the picture"),
      longEdge: num(1000, 320, 2000, "Longest edge in pixels"),
    }),
    budget: { gzipBytes: 1000 },
    reducedMotion: "A still picture; there is no motion to reduce.",
    rtl: { supported: true, how: "No text of its own; the design is " +
      "printed as given." },
    fallback: "The baked PNG as an <img> with the client's own alt " +
      "text; it needs no script.",
    needs: ["picture"] },
];
