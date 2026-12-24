// The web block this package lists for the catalogue (R1): one of the
// cursors that draw no object, over the mount.
import type { JsonSchema, WebBlockDescriptor }
  from "../../site-runtime/src/web-blocks";
import { DRAWN_CURSORS } from "../../../tools/lib/own-pieces.mjs";
import { MARKETING_CURSORS } from "./cursors";

const IDS = MARKETING_CURSORS.map((c) => c.id)
  .filter((id) => !DRAWN_CURSORS.includes(id));

export const WEB_BLOCKS: WebBlockDescriptor[] = [
  { id: "cursor-piece", package: "@payroll/marketing-cursor-library",
    family: "interact", kind: "mount", mount: "marketingMountCursor",
    what: "A cursor.",
    props: { type: "object", additionalProperties: false, properties: {
      cursor: { type: "string", default: "dot-ring", enum: IDS,
        description: "The cursor" } as JsonSchema,
      tune: { type: "object", default: {}, additionalProperties: true,
        description: "colour0 to colour2, size, speed and the cursor's " +
          "own sliders" } as JsonSchema } },
    budget: { gzipBytes: 42000, frameMs: 6 },
    reducedMotion: "Nothing is drawn; the native pointer stays.",
    rtl: { supported: true, how: "It follows the pointer, not the text." },
    fallback: "The mount's own content with the native pointer.",
    needs: ["none"] },
];
