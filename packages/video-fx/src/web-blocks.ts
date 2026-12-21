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

export const WEB_BLOCKS: WebBlockDescriptor[] = [
  { id: "video-fx-clip", package: "@payroll/marketing-video-fx",
    family: "pictures", kind: "bake", mount: "runVideoFx",
    what: "Bakes a clip with a slit-scan, motion-trace, VHS, " +
      "motion-blur or CRT move into an H.264 MP4 the page plays.",
    props: obj({
      preset: pick("vhs", ["slit-scan", "trace", "vhs", "motion-blur",
        "crt"], "Which move"),
      maxWidth: num(480, 160, 1920, "Widest frame in pixels"),
      input: str("source.mp4", "The clip to read"),
    }),
    budget: { gzipBytes: 82500 },
    reducedMotion: "The poster frame stays; the clip never autoplays.",
    rtl: { supported: true, how: "No text; the picture is direction free." },
    fallback: "A poster <img> inside the <video>; no script needed.",
    needs: ["video"] },
];
