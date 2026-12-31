// The web block this package lists for the catalogue (R1).
import type { JsonSchema, WebBlockDescriptor }
  from "../../site-runtime/src/web-blocks";

const str = (d: string, description: string,
  more: Partial<JsonSchema> = {}): JsonSchema =>
  ({ type: "string", default: d, description, ...more });
const num = (d: number, minimum: number, maximum: number,
  description: string): JsonSchema =>
  ({ type: "number", default: d, minimum, maximum, description });
const obj = (properties: Record<string, JsonSchema>): JsonSchema =>
  ({ type: "object", properties, additionalProperties: false });

export const WEB_BLOCKS: WebBlockDescriptor[] = [
  { id: "mockup-screen-clip", package: "@payroll/marketing-mockup-screen",
    family: "pictures", kind: "bake", mount: "screenClip",
    what: "A screen recording played on the screen of a posed, lit " +
      "device and written as an MP4.",
    props: obj({
      device: str("phone-duo", "A mockup-studio device with a screen"),
      recording: str("recording.mp4", "The screen recording"),
      longEdge: num(1280, 320, 1920, "Longest edge in pixels"),
    }),
    budget: { gzipBytes: 1000 },
    reducedMotion: "The poster frame of the device stays; no autoplay.",
    rtl: { supported: true, how: "No text; the recording is as given." },
    fallback: "A poster <img> inside the <video>; no script needed.",
    needs: ["video"] },
];
