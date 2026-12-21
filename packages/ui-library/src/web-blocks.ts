// The web block this package lists for the catalogue (R1): a style
// system an order picks per brief.
import type { WebBlockDescriptor }
  from "../../site-runtime/src/web-blocks";
import { MARKETING_STYLE_SYSTEMS } from "./style-systems";

const IDS = MARKETING_STYLE_SYSTEMS.map((s) => s.id);

export const WEB_BLOCKS: WebBlockDescriptor[] = [
  { id: "style-system", package: "@payroll/marketing-ui-library",
    family: "style", kind: "markup", mount: "marketingStyleVars",
    what: `A whole style for the site: type, colour, spacing, motion `
      + `and icon stroke, ${IDS.length} to pick from.`,
    props: { type: "object", additionalProperties: false, properties: {
      style: { type: "string", default: IDS[0]!, enum: IDS,
        description: "Which style system the site wears" } } },
    budget: { gzipBytes: 1200 },
    reducedMotion: "The style's motion times are tokens; the page sets "
      + "them to zero when the visitor asks for less.",
    rtl: { supported: true, how: "Arabic gets its own family, no "
      + "tracking, and logical spacing." },
    fallback: "The same tokens as plain CSS custom properties on :root.",
    needs: ["none"] },
];
