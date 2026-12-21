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
  { id: "scene-events", package: "@payroll/marketing-scene-events",
    family: "interact", kind: "mount", mount: "mountEvents",
    what: "Binds appear, scroll, hover, mouse move, stages and " +
      "breakpoints to a scene's parameters.",
    props: obj({
      specs: { type: "array", minItems: 1, maxItems: 32,
        description: "One event spec each, see the package README",
        default: [{ kind: "appear", param: "amount", from: 0, to: 1,
          duration: 400 }],
        items: obj({
          kind: pick("appear", ["appear", "scrollInView",
            "whileScrolling", "hover"], "The event"),
          param: str("amount", "The scene parameter it drives"),
          from: num(0, -1000, 1000, "Value at rest"),
          to: num(1, -1000, 1000, "Value when the event has run"),
          duration: num(400, 50, 5000, "Milliseconds the move takes"),
        }) },
    }),
    budget: { gzipBytes: 4000 },
    reducedMotion: "Parameters jump to their end value; no tween.",
    rtl: { supported: true, how: "Pointer x is mirrored in RTL pages." },
    fallback: "The scene's own CSS still; events change nothing without " +
      "script.",
    needs: ["none"] },
];
