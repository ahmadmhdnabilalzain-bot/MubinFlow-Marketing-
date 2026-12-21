// The web block this package lists for the catalogue (R1).
import type { JsonSchema, WebBlockDescriptor }
  from "../../site-runtime/src/web-blocks";

const str = (d: string, description: string,
  more: Partial<JsonSchema> = {}): JsonSchema =>
  ({ type: "string", default: d, description, ...more });

export const WEB_BLOCKS: WebBlockDescriptor[] = [
  { id: "shader-author-loop", package: "@payroll/marketing-shader-author",
    family: "pictures", kind: "bake", mount: "authorShader",
    what: "A shader written from the client's brief, compile-checked " +
      "and drawn as a 12 second seamless loop baked into an H.264 " +
      "MP4 the page plays; its GLSL source is kept in the build.",
    props: { type: "object", additionalProperties: false, properties: {
      brief: str("Warm light moving across desert dunes at dusk",
        "What the picture is, in the client's words",
        { minLength: 12, maxLength: 300 }),
      colours: { type: "array", minItems: 0, maxItems: 5, default: [],
        description: "Up to five hex colours, dark to light",
        items: { type: "string", pattern: "^#[0-9a-fA-F]{6}$" } },
    } },
    budget: { gzipBytes: 82500 },
    reducedMotion: "The poster frame stays; the clip never autoplays.",
    rtl: { supported: true, how: "No text; the picture is direction " +
      "free." },
    fallback: "A poster <img> inside the <video>; no script needed.",
    needs: ["none"] },
];
