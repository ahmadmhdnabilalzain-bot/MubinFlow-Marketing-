import { z } from "zod";
import { text } from "./primitives";
import {
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";

/** The sizes every concept is tested at, in pixels across. */
export const MARKETING_LOGO_TEST_SIZES = [16, 32, 64, 512, 2048] as const;

const SizeTest = z.strictObject({
  pixels: z.number().int().min(8).max(8192),
  reads: z.boolean(),
  note: text(1, 300),
});

const Hex = z.string().regex(/^#[0-9A-Fa-f]{6}$/);

const Colours = marketingSection({
  hex: z.array(Hex).min(1).max(6),
  mono: z.boolean(),
  reverse: z.boolean(),
  contrastRatio: z.number().min(1).max(21),
});

const Route = z.strictObject({
  name: text(1, 80),
  idea: text(1, 300),
  construction: marketingProse(800),
  pairing: marketingProse(800),
  colours: Colours,
  sizeTests: marketingTable(SizeTest, { min: 5 }),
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

const Choice = marketingSection({
  chosen: text(1, 80).nullable(),
  revisionRoundUsed: z.boolean(),
});

/** The body of the logo concept routes. */
export const MarketingLogoRoutesBody = z.strictObject({
  search: marketingProse(1200),
  routes: marketingTable(Route, { min: 2, max: 3 }),
  choice: Choice,
}).superRefine((b, ctx) => {
  const names = b.routes.map((r) => r.name);
  if (new Set(names).size !== names.length) {
    ctx.addIssue({ code: "custom", path: ["routes"],
      message: "route names differ" });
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
  "Routes": "routes",
  "Choice": "choice",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_LOGO_ROUTES_HEADER = [] as const;
