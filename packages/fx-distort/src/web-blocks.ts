// The web blocks this package lists for the catalogue (R1).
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
import { DISTORT } from "./effects";

const PKG = "@payroll/marketing-fx-distort";

export const WEB_BLOCKS: WebBlockDescriptor[] = [
  { id: "distort-effects", package: PKG, family: "layers", kind: "mount",
    mount: "registerDistort",
    what: "Six distortions a layer of the stack may carry: liquify, " +
      "swirl, polar, stretch, flow and shatter.",
    props: obj({
      effect: pick(DISTORT[0]?.id ?? "", DISTORT.map((d) => d.id),
        "Which distortion"),
      params: { type: "object", default: {}, additionalProperties: true,
        description: "The effect's controls, each with a range" },
    }),
    budget: { gzipBytes: 5000, frameMs: 8 },
    reducedMotion: "The distortion holds one frame; time does not run.",
    rtl: { supported: true, how: "Centres are mirrored by the page." },
    fallback: "The undistorted layer as a still.",
    needs: ["picture"] },
  { id: "distort-feedback", package: PKG, family: "layers", kind: "mount",
    mount: "mountFeedback",
    what: "A feedback engine with a pointer brush and a light trail.",
    props: obj({
      decay: num(0.9, 0, 0.995, "Share of the picture kept each frame"),
      zoom: num(1.01, 0.9, 1.1, "Zoom each frame (above 1 grows)"),
      rotate: num(1.5, -10, 10, "Turn each frame, in degrees"),
      inject: num(0.35, 0, 1, "How much of the source feeds back in"),
      colour: str("#ffffff", "Brush colour", { pattern: HEX }),
      radius: num(0.05, 0.005, 0.3, "Brush radius, share of the canvas"),
    }),
    budget: { gzipBytes: 7500, frameMs: 8 },
    reducedMotion: "The canvas stays clear; the brush draws nothing.",
    rtl: { supported: true, how: "No text; the pointer works either way." },
    fallback: "A flat colour or the source picture in the box.",
    needs: ["picture"] },
];
