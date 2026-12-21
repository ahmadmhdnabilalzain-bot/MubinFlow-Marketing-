// The web blocks this package lists for the catalogue (R1): one per
// control in MICRO_SPECS.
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
import { MICRO_SPECS } from "./specs";

const NAMES: Record<string, string> = { switch: "Switch",
  checkbox: "Checkbox", range: "Range", stepper: "Stepper",
  tooltip: "Tooltip", input: "Input", selector: "Selector",
  pagination: "Pagination", breadcrumb: "Breadcrumb",
  accordion: "Accordion", modal: "Modal" };

export const WEB_BLOCKS: WebBlockDescriptor[] = MICRO_SPECS.map((m) => ({
  id: `ui-micro-${m.id}`, package: "@payroll/marketing-ui-micro",
  family: "ui", kind: "markup" as const, mount: NAMES[m.id] ?? m.id,
  what: `A small ${m.title.en.toLowerCase()} control, English and Arabic.`,
  props: obj({
    lang: pick("en", ["en", "ar"], "Language and direction"),
    tune: { type: "object", default: {}, additionalProperties: true,
      description: "Tuning values from the control's schema" },
  }),
  budget: { gzipBytes: 3500 },
  reducedMotion: "Transitions are off under prefers-reduced-motion.",
  rtl: { supported: true, how: "Logical CSS only; direction comes from " +
    "the page." },
  fallback: "Native form controls or plain HTML underneath.",
  needs: ["none" as const],
}));
