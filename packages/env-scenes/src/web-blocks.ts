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
import { FINISH_IDS, RIG_IDS, TIME_IDS } from "./types";

/** The worlds a page may place: cloud, water and terrain. The others
 * are named objects built from shapes, which no client gets. */
export const PAGE_WORLDS = ["sky", "coast", "dunes", "terrain"] as const;

export const WEB_BLOCKS: WebBlockDescriptor[] = [
  { id: "env-scene", package: "@payroll/marketing-env-scenes",
    family: "scene", kind: "mount", mount: "envRenderer",
    what: "A real-time three.js world behind text, lit by a chosen rig " +
      "and finish.",
    props: obj({
      family: pick("sky", PAGE_WORLDS, "Which world"),
      time: pick("noon", TIME_IDS, "Time of day"),
      accent: str("#2b3fff", "Brand colour the scene picks up",
        { pattern: HEX }),
      rig: pick("daylight", RIG_IDS, "How the world is lit; a rig " +
        "other than daylight replaces the time's light"),
      finish: pick("satin", FINISH_IDS, "Surface of the pieces in " +
        "the world"),
      seed: num(1, 0, 99999, "Same seed, same world"),
    }),
    budget: { gzipBytes: 9000, frameMs: 16 },
    reducedMotion: "The first view, no camera travel.",
    rtl: { supported: true, how: "The camera's sideways travel mirrors." },
    fallback: "An SVG still of the same world (stillFallbackSvg).",
    needs: ["none"] },
];
