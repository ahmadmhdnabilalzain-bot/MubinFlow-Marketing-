// The web block this package lists for the catalogue (R1): the live
// 3D and perspective pieces, one by name.
import type { JsonSchema, WebBlockDescriptor }
  from "../../site-runtime/src/web-blocks";

/** The pieces a page may place. "orb" is listed so that the build can
 * refuse it in words (the owner's bans, ui-bans-2 part C). */
export const FX_PIECE_NAMES = ["tunnel", "helix", "tilt", "blob", "glass",
  "sculpt", "star", "beams", "orb"] as const;
/** The pieces that show the order's own pictures as cards. */
export const FX_CARD_NAMES = ["tunnel", "helix", "tilt"] as const;

const HEX = "^#[0-9a-fA-F]{6}$";

export const WEB_BLOCKS: WebBlockDescriptor[] = [
  { id: "fx-piece", package: "@payroll/marketing-site-shaders",
    family: "scene", kind: "mount", mount: "mount",
    what: "A live 3D piece behind the mount; tunnel, helix and tilt " +
      "show the mount's own pictures as cards.",
    props: { type: "object", additionalProperties: false, properties: {
      name: { type: "string", default: "blob", enum: FX_PIECE_NAMES,
        description: "The piece" } as JsonSchema,
      colours: { type: "array", default: [], minItems: 0, maxItems: 6,
        items: { type: "string", pattern: HEX },
        description: "2 to 6 brand colours, the ground first; no " +
          "beige or purple" } as JsonSchema } },
    budget: { gzipBytes: 20000, frameMs: 24 },
    reducedMotion: "A flat ground in the first colour; the content stays.",
    rtl: { supported: true, how: "It is drawn behind the content." },
    fallback: "The mount's own words and pictures on a flat ground.",
    needs: ["none"] },
];
