import type { MarketingBlock, MarketingControl,
  MarketingTemplateDef } from "./types";
import { TOP_BLOCKS } from "./blocks-top";
import { MID_BLOCKS } from "./blocks-mid";
import { DASH_BLOCKS } from "./blocks-dash";
import { SCREEN_BLOCKS } from "./blocks-screen";
import { SITE_BLOCKS } from "./blocks-site";
import { MARKETING_TEMPLATES } from "./templates";
import { marketingControlsFor } from "./schema";

export const MARKETING_BLOCKS: MarketingBlock[] = [...TOP_BLOCKS,
  ...MID_BLOCKS, ...DASH_BLOCKS, ...SCREEN_BLOCKS, ...SITE_BLOCKS];

const BLOCK = new Map(MARKETING_BLOCKS.map((b) => [b.id, b]));
const TEMPLATE = new Map(MARKETING_TEMPLATES.map((t) => [t.id, t]));

export function marketingBlockById(id: string): MarketingBlock {
  const b = BLOCK.get(id);
  if (!b) throw new Error(`unknown block: ${id}`);
  return b;
}

export function marketingTemplateById(id: string): MarketingTemplateDef {
  const t = TEMPLATE.get(id);
  if (!t) throw new Error(`unknown template: ${id}`);
  return t;
}

/** Default colours and type by industry, so no two samples look alike. */
export const MARKETING_SAMPLE_LOOK: Record<string,
  Record<string, string>> = {
  clinic: { ink: "#10302c", paper: "#f3f7f4", accent: "#0b6b5d",
    surface: "#ffffff", display: "serif" },
  trade: { ink: "#0d1b2e", paper: "#f5f3ee", accent: "#a14a08",
    surface: "#ffffff", display: "sans" },
  shop: { ink: "#2b1a10", paper: "#f6efe4", accent: "#8a5a16",
    surface: "#fffaf1", display: "serif" },
  ai: { ink: "#12102b", paper: "#f4f3fb", accent: "#4a3fd6",
    surface: "#ffffff", display: "sans" },
};

/** The controls of a template: shared, its blocks' own, its own. */
export function marketingTemplateControls(
  id: string): MarketingControl[] {
  const t = marketingTemplateById(id);
  const own = new Map<string, MarketingControl>();
  for (const b of t.blocks) {
    for (const c of marketingBlockById(b).controls) own.set(c.key, c);
  }
  for (const c of t.controls) own.set(c.key, c);
  const look = MARKETING_SAMPLE_LOOK[t.sample] ?? {};
  return marketingControlsFor([...own.values()]).map((c) => {
    const d = look[c.key];
    return d === undefined ? c : { ...c, default: d } as MarketingControl;
  });
}
