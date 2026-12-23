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
    what: "Binds appear, scroll, hover, mouse move, stages, " +
      "breakpoints and a pointer-scrubbed sequence to a scene's " +
      "parameters.",
    props: obj({
      specs: { type: "array", minItems: 1, maxItems: 32,
        description: "One event spec each, see the package README",
        default: [{ kind: "appear", param: "amount", from: 0, to: 1,
          duration: 400 }],
        items: obj({
          kind: pick("appear", ["appear", "scrollInView",
            "whileScrolling", "hover", "mouseMove", "stages",
            "breakpoints", "scrub"], "The event"),
          param: str("amount", "The scene parameter it drives"),
          from: num(0, -1000, 1000, "Value at rest"),
          to: num(1, -1000, 1000, "Value when the event has run"),
          duration: num(400, 50, 5000, "Milliseconds the move takes"),
          axis: pick("x", ["x", "y"], "mouseMove and scrub: the pointer "
            + "axis that moves it"),
          smoothMs: num(120, 0, 2000, "mouseMove and scrub: ms the "
            + "value takes to catch the pointer"),
          touch: pick("ignore", ["ignore", "track", "tap", "drag"],
            "What a touch does: mouseMove ignore or track, hover ignore "
            + "or tap, scrub ignore or drag"),
          steps: { type: "array", maxItems: 12, default: [],
            description: "stages: the stops in order, each at ms from "
              + "the start, easing to its value over its duration",
            items: obj({ name: str("on", "Stage name"),
              at: num(0, 0, 60000, "Milliseconds from the start"),
              duration: num(400, 0, 5000, "Milliseconds to arrive"),
              to: num(1, -1000, 1000, "Value it reaches") }) },
          loopMs: num(0, 0, 120000, "stages: repeat every this many "
            + "ms; 0 plays once"),
          autoplay: bool(true, "stages: start without waiting"),
          rules: { type: "array", maxItems: 6, default: [],
            description: "breakpoints: from this screen width up the "
              + "parameter takes the value",
            items: obj({ name: str("wide", "Rule name"),
              minWidth: num(768, 0, 4000, "Screen width in pixels"),
              value: num(1, -1000, 1000, "Value from that width") }) },
          frames: num(24, 2, 240, "scrub: frames in the sequence; the "
            + "parameter gets the frame position, 0 to 1, mapped "
            + "between from and to"),
          mode: pick("position", ["position", "trail"],
            "scrub: the pointer's place picks the frame, or its "
            + "travel advances them"),
        }) },
    }),
    budget: { gzipBytes: 4000 },
    reducedMotion: "Parameters jump to their end value; no tween. "
      + "Stages that run over five seconds otherwise carry a stop button.",
    rtl: { supported: true, how: "Pointer x is read as it is, so the "
      + "effect follows the cursor in RTL pages too." },
    fallback: "The scene's own CSS still; events change nothing without " +
      "script.",
    needs: ["none"] },
];
