// The web block this package lists for the catalogue (R1).
import type { JsonSchema, WebBlockDescriptor }
  from "../../site-runtime/src/web-blocks";

const num = (d: number, minimum: number, maximum: number,
  description: string): JsonSchema =>
  ({ type: "number", default: d, minimum, maximum, description });
const pick = (d: string, values: readonly string[],
  description: string): JsonSchema =>
  ({ type: "string", default: d, enum: values, description });
const obj = (properties: Record<string, JsonSchema>): JsonSchema =>
  ({ type: "object", properties, additionalProperties: false });

export const WEB_BLOCKS: WebBlockDescriptor[] = [
  { id: "mark-3d", package: "@payroll/marketing-vectorise",
    family: "pictures", kind: "bake", mount: "extrudeSvg",
    what: "Extrudes the client's own flat SVG mark into a 3D model, " +
      "holes kept, and shows it turning on a light rig.",
    props: obj({
      svg: { type: "string", default: "mark.svg",
        description: "The client's mark: an SVG file of the order made " +
          "of filled shapes (no text, gradients, masks or filters)" },
      depth: num(0.05, 0.01, 0.2, "Thickness of the mark in metres"),
      pose: pick("upright", ["upright", "flat"],
        "upright stands the mark on a plinth; flat lies it on the ground"),
      stage: pick("post-grade", ["post-grade", "atmos-hero"],
        "The turning stage that shows the model"),
    }),
    budget: { gzipBytes: 40000 },
    reducedMotion: "The model stays still; the no-script picture shows.",
    rtl: { supported: true, how: "The stage turns the other way in " +
      "right-to-left pages; the mark itself is never mirrored." },
    fallback: "An <img> of the same SVG with the client's own alt text.",
    needs: ["picture", "model"] },
];
