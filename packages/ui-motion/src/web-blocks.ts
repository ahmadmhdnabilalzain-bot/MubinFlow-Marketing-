// The web block this package lists for the catalogue (R1). The piece
// ids come from index.ts, so the list is built by a function it calls.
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

/** The pieces a client page may place (the rest the owner's bans
 * refuse: page waits, orbs, "thinking" dots and an idle pill). */
export const PAGE_PIECES: readonly string[] = ["glow-card", "chart-bars"];

export const uiMotionBlocks = (ids: readonly string[]):
WebBlockDescriptor[] => [
  { id: "ui-motion-piece", package: "@payroll/marketing-ui-motion",
    family: "ui", kind: "markup", mount: "uiMotionPiece",
    what: "Small motion pieces (the id prop) as plain HTML and CSS. " +
      "A wait shows the shape of what comes with one slow sweep of " +
      "light, never dots or a wheel.",
    props: obj({
      id: pick("glow-card", ids.filter((i) => PAGE_PIECES.includes(i)),
        "Which piece"),
      lang: pick("en", ["en", "ar"], "Language and direction"),
      label: str("", "Replaces the default words"),
      accent: str("#2b6cb0", "Accent colour as a plain CSS colour"),
      still: bool(false, "Show the finished picture, no animation"),
    }),
    budget: { gzipBytes: 1000 },
    reducedMotion: "Animation is off; the finished picture shows.",
    rtl: { supported: true, how: "Arabic sets dir=rtl; slides and spins " +
      "flip." },
    fallback: "The piece is plain HTML and CSS; no script is needed.",
    needs: ["none"] },
];
