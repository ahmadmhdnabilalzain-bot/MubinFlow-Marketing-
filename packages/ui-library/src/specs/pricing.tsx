import { MarketingPackageBuilder, MarketingPricingTable,
  MarketingPricingTiers } from "../components/pricing";
import { FOCUS, MOTION_COLOUR, MOTION_STILL, TARGETS } from "./common";
import type { MarketingSpec } from "../spec";

export const PRICING_SPECS: MarketingSpec[] = [
  { id: "pricing-tiers", name: "MarketingPricingTiers", family: "pricing",
    summary: "Plans side by side with a monthly or yearly switch.",
    props: ["title*|string|Section heading.", "lede|string|Support line.",
      "plans*|MarketingPlan[]|id, name, blurb, monthly, yearly, "
      + "features, cta, featured.",
      "currency|string|ISO code; default AED.",
      "yearlyFirst|boolean|Start on yearly prices."],
    parts: ["Switch|div|group of two toggle buttons|aria-pressed=",
      "Plan|article|article named by its plan|<article",
      "Price|p|text with currency|class=\"mf-price\"",
      "Badge|p|text, not colour alone|class=\"mf-badge\"",
      "Status|p|status, announces the period|role=\"status\""],
    keyboard: ["Tab reaches the switch then each plan's button; "
      + "Space or Enter toggles.", TARGETS, FOCUS],
    screenReader: ["The switch buttons report pressed or not.",
      "Changing the period is announced.",
      "Prices are formatted for the page language, Western digits."],
    motion: MOTION_COLOUR,
    sample: (s) => <MarketingPricingTiers title={s.titles.pricing}
      plans={s.plans} /> },
  { id: "pricing-table", name: "MarketingPricingTable", family: "pricing",
    summary: "A comparison table: plans across, features down.",
    props: ["title*|string|Section heading.",
      "caption*|string|What the table shows (also its region name).",
      "columns*|string[]|Plan names.",
      "rows*|{feature, values}[]|Values are text or true/false."],
    parts: ["Region|div|scrollable region, focusable|role=\"region\"",
      "Table|table|table with a caption|<caption",
      "Column heads|th scope=col|column headers|scope=\"col\"",
      "Row heads|th scope=row|row headers|scope=\"row\""],
    keyboard: ["Tab focuses the scroll region so arrow keys scroll "
      + "it on a narrow screen."],
    screenReader: ["Real table markup: headers are tied to cells.",
      "A tick or dash is read as Included or Not included."],
    motion: MOTION_STILL,
    sample: (s) => <MarketingPricingTable title={s.titles.table}
      caption={s.table.caption} columns={s.table.columns}
      rows={s.table.rows} /> },
  { id: "package-builder", name: "MarketingPackageBuilder",
    family: "pricing", summary: "Tick the extras; the total updates.",
    props: ["title*|string|Section heading.",
      "baseLabel*|string|Name of the base item.",
      "base*|number|Base price.", "addons*|MarketingAddon[]|id, label, price.",
      "cta*|MarketingAction|The button under the total.",
      "currency|string|ISO code; default AED."],
    parts: ["Group|fieldset|group named by its legend|<legend",
      "Option|input type=checkbox|checkbox with a label|type=\"checkbox\"",
      "Total|output|live value, announced politely|<output"],
    keyboard: ["Tab moves between boxes; Space ticks.", TARGETS],
    screenReader: ["Each box is read with its label and price.",
      "The total is announced when it changes."],
    motion: MOTION_STILL,
    sample: (s) => <MarketingPackageBuilder title={s.titles.builder}
      baseLabel={s.builder.baseLabel} base={s.builder.base}
      addons={s.builder.addons} cta={s.navCta} /> },
];
