// The web block this package lists for the catalogue (R1).
import type { JsonSchema, WebBlockDescriptor }
  from "../../site-runtime/src/web-blocks";
import { EASES } from "./types";

const num = (d: number, minimum: number, maximum: number,
  description: string): JsonSchema =>
  ({ type: "number", default: d, minimum, maximum, description });
const pick = (d: string, values: readonly string[],
  description: string): JsonSchema =>
  ({ type: "string", default: d, enum: values, description });

export const WEB_BLOCKS: WebBlockDescriptor[] = [
  { id: "scene-sequence", package: "@payroll/marketing-scene-sequence",
    family: "pictures", kind: "bake", mount: "renderSequence",
    what: "Two to four shader looks joined by a transition, their " +
      "speed eased, baked into one H.264 MP4 clip the page plays.",
    props: { type: "object", additionalProperties: false, properties: {
      looks: { type: "array", minItems: 2, maxItems: 4,
        default: ["jade-flute-glass-001", "ember-rays-011"],
        description: "Look ids of the shader library, in order",
        items: { type: "string", pattern: "^[a-z0-9-]{3,60}$" } },
      shotSeconds: num(3, 1, 4, "Seconds each look is on screen"),
      join: pick("fade", ["fade", "dissolve", "fadeblack", "wipeleft",
        "slideleft", "zoomin"], "How one look gives way to the next"),
      joinSeconds: num(0.8, 0.3, 1.5, "Seconds each join lasts"),
      ease: pick("inOut", EASES, "How the speed of each look moves"),
      width: num(640, 320, 1280, "Width of the clip in pixels"),
    } },
    budget: { gzipBytes: 82500 },
    reducedMotion: "The poster frame stays; the clip never autoplays.",
    rtl: { supported: true, how: "No text; the picture is direction " +
      "free." },
    fallback: "A poster <img> inside the <video>; no script needed.",
    needs: ["none"] },
];
