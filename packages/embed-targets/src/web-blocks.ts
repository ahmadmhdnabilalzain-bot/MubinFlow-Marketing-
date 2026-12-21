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
  { id: "embed-target", package: "@payroll/marketing-embed-targets",
    family: "embed", kind: "bake", mount: "embedTarget",
    what: "One shader file of the order written as the files for html, " +
      "react, next, vue, svelte, framer, webflow or json, each with " +
      "its own runtime, kept in the build's handoff folder for the " +
      "client's developer; the page lists them.",
    props: obj({
      target: pick("html", ["html", "react", "next", "vue", "svelte",
        "framer", "webflow", "json"], "Where it is going"),
      scale: num(1, 0.25, 2, "Canvas size against its box"),
      dpi: num(2, 1, 3, "Ceiling on device pixels per CSS pixel"),
      fps: num(60, 1, 120, "Frame ceiling"),
      lazyLoad: bool(true, "Build the canvas once it scrolls into view"),
      production: bool(true, "Failures fall back silently"),
      fragment: str("scene.frag", "A GLSL ES 3.00 file of the order"),
      fallback: str("linear-gradient(160deg, #e9d3a6, #1f7a7a)",
        "A CSS colour or gradient shown first"),
      loop: num(8, 1, 60, "Seconds for one seamless cycle"),
    }),
    budget: { gzipBytes: 3000 },
    reducedMotion: "The scene shows its still frame.",
    rtl: { supported: true, how: "No text; the picture is direction " +
      "free." },
    fallback: "The client's own words in the box; the page links the files.",
    needs: ["none"] },
];
