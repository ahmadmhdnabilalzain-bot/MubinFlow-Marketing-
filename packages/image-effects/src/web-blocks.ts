// The web block this package lists for the catalogue (R1): any of the
// 84 looks on one picture of the order, baked at build time (T06).
import type { JsonSchema, WebBlockDescriptor }
  from "../../site-runtime/src/web-blocks";
import { MARKETING_PRESETS } from "./presets";

/** The look slugs the block accepts: every preset the package has. */
export const IMAGE_LOOK_SLUGS: readonly string[] =
  Object.keys(MARKETING_PRESETS);

const LOOK: JsonSchema = { type: "string", default: "halftone-generator",
  enum: IMAGE_LOOK_SLUGS,
  description: "Which look is put on the picture (a preset slug)" };
const STRENGTH: JsonSchema = { type: "number", default: 1, minimum: 0,
  maximum: 1, description: "0 keeps the picture, 1 is the full look" };

export const MARKETING_WEB_BLOCKS: WebBlockDescriptor[] = [
  { id: "image-look", package: "@payroll/marketing-image-effects",
    family: "pictures", kind: "bake", mount: "image-look",
    what: "Puts one of 84 texture looks (ASCII, dither, halftone, riso, " +
      "CRT, stipple and more) on a picture of the order, as a baked " +
      "picture.",
    props: { type: "object", additionalProperties: false,
      properties: { look: LOOK, strength: STRENGTH } },
    budget: { gzipBytes: 64500 },
    reducedMotion: "The result is a still picture; nothing moves.",
    rtl: { supported: true, how: "A picture has no text direction." },
    fallback: "The order's own picture, with the client's alt text, " +
      "under the baked one.",
    needs: ["picture"] },
];
