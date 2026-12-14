import { z } from "zod";
import { text } from "./primitives";
import {
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";
import { MarketingCheckRow } from "./marketing-alternatives";

/** The small sizes of the test sheet, in pixels across. Large sizes
 *  are not recorded here: no later step in this document needs them,
 *  and the file build checks the signed mark at final size itself. */
export const MARKETING_LOGO_TEST_SIZES = [16, 24, 32, 80] as const;

const SizeTest = z.strictObject({
  pixels: z.number().int().min(8).max(8192),
  reads: z.boolean(),
  note: text(1, 300),
});

const View = marketingSection({
  holds: z.boolean(),
  note: text(1, 300),
});

/** The other views of the test sheet, besides the small sizes. */
const Views = marketingSection({
  oneColour: View,
  reversed: View,
  blurred: View,
  shelf: View,
});

const Hex = z.string().regex(/^#[0-9A-Fa-f]{6}$/);

const Colours = marketingSection({
  hex: z.array(Hex).min(1).max(6),
  contrastRatio: z.number().min(1).max(21),
});

const Route = z.strictObject({
  name: text(1, 80),
  idea: text(1, 300),
  construction: marketingProse(800),
  pairing: marketingProse(800),
  colours: Colours,
  sizeTests: marketingTable(SizeTest, { min: 4 }),
  views: Views,
  mockups: z.array(text(1, 200)).min(2).max(3),
  weakestPoint: marketingProse(400),
}).superRefine((r, ctx) => {
  const sizes = r.sizeTests.map((t) => t.pixels);
  for (const need of MARKETING_LOGO_TEST_SIZES) {
    if (!sizes.includes(need)) {
      ctx.addIssue({ code: "custom", path: ["sizeTests"],
        message: `no test at ${need} pixels` });
    }
  }
  if (r.colours.contrastRatio < 4.5) {
    ctx.addIssue({ code: "custom", path: ["colours", "contrastRatio"],
      message: "the mark on its ground needs at least 4.5 to 1" });
  }
});

/** A check of these routes, with the result beside it once it has run
 * ("not run" until it can). The pack example lists checks without one,
 * and the patch records must stay empty, so the field is optional. */
const CheckRow = MarketingCheckRow.extend({
  result: text(1, 200).optional(),
});

/** Three marks are built; two are shown. */
const Built = marketingSection({
  names: z.array(text(1, 80)).length(3),
  dropped: text(1, 80),
  droppedBecause: marketingProse(300),
});

const Choice = marketingSection({
  chosen: text(1, 80).nullable(),
  revisionRoundUsed: z.boolean(),
});

/** The body of the logo concept routes. */
export const MarketingLogoRoutesBody = z.strictObject({
  search: marketingProse(1200),
  built: Built,
  routes: marketingTable(Route, { min: 2, max: 2 }),
  checkPlan: marketingTable(CheckRow, { min: 1 }),
  choice: Choice,
}).superRefine((b, ctx) => {
  const names = b.routes.map((r) => r.name);
  if (new Set(names).size !== names.length) {
    ctx.addIssue({ code: "custom", path: ["routes"],
      message: "route names differ" });
  }
  const built = b.built.names;
  if (new Set(built).size !== built.length) {
    ctx.addIssue({ code: "custom", path: ["built", "names"],
      message: "built names differ" });
  }
  const shown = new Set(names);
  if (!built.includes(b.built.dropped) || shown.has(b.built.dropped)) {
    ctx.addIssue({ code: "custom", path: ["built", "dropped"],
      message: "the dropped mark is a built mark that is not shown" });
  }
  for (const n of names) {
    if (!built.includes(n)) {
      ctx.addIssue({ code: "custom", path: ["routes"],
        message: `${n} is shown but was not built` });
    }
  }
  const c = b.choice.chosen;
  if (c !== null && !names.includes(c)) {
    ctx.addIssue({ code: "custom", path: ["choice", "chosen"],
      message: "the chosen route is one of the routes" });
  }
});
export type MarketingLogoRoutesBody = z.infer<typeof MarketingLogoRoutesBody>;

/** The whole set of logo routes: frame and body. */
export const MarketingLogoRoutes =
  marketingArtifact("logo-routes", MarketingLogoRoutesBody);
export type MarketingLogoRoutes = z.infer<typeof MarketingLogoRoutes>;

/** Template heading -> body key. */
export const MARKETING_LOGO_ROUTES_SECTIONS = {
  "Search before drawing": "search",
  "Built and dropped": "built",
  "Routes": "routes",
  "Check plan": "checkPlan",
  "Choice": "choice",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_LOGO_ROUTES_HEADER = [] as const;
