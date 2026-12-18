import type { MarketingBlock, MarketingControl,
  MarketingTemplateDef } from "./types";
import { TOP_BLOCKS } from "./blocks-top";
import { MID_BLOCKS } from "./blocks-mid";
import { DASH_BLOCKS } from "./blocks-dash";
import { SCREEN_BLOCKS } from "./blocks-screen";
import { MARKETING_TEMPLATES } from "./templates";
import { marketingControlsFor } from "./schema";

export const MARKETING_BLOCKS: MarketingBlock[] = [...TOP_BLOCKS,
  ...MID_BLOCKS, ...DASH_BLOCKS, ...SCREEN_BLOCKS];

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

/** The controls of a template: shared, its blocks' own, its own. */
export function marketingTemplateControls(
  id: string): MarketingControl[] {
  const t = marketingTemplateById(id);
  const own = new Map<string, MarketingControl>();
  for (const b of t.blocks) {
    for (const c of marketingBlockById(b).controls) own.set(c.key, c);
  }
  for (const c of t.controls) own.set(c.key, c);
  return marketingControlsFor([...own.values()]);
}
