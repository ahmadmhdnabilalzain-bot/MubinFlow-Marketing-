// Our own pictures (made by tools/template-art.mjs, listed with the
// sample business each shows in org/template-art.json). Page templates
// have their own; sections and the rest wear their sample's.
import fs from "node:fs";

/** Picture id to the sample business it shows. */
export const MARKETING_ART: Record<string, string> = {
  "clinic-calm": "clinic", "clinic-families": "clinic",
  "freight-line": "trade", "freight-quote": "trade",
  "saas-ops": "trade", "saas-pricing-led": "ai",
  "store-front": "shop", "store-gift": "shop",
  "ai-assistant": "ai", "ai-agents": "ai",
};

const SAMPLE_ART: Record<string, string> = { clinic: "clinic-calm",
  trade: "freight-line", shop: "store-front", ai: "ai-assistant" };

const NONE = new Set(["dashboard", "app-screen", "design-system"]);

/** The picture id a template wears, or null (dashboards, screens). */
export function marketingArtId(template: string, family: string,
  sample: string): string | null {
  if (NONE.has(family)) return null;
  if (MARKETING_ART[template]) return template;
  return SAMPLE_ART[sample] ?? null;
}

export function marketingArtBytes(id: string): Uint8Array {
  const f = new URL(`../art/${id}.jpg`, import.meta.url);
  if (!fs.existsSync(f)) throw new Error(`picture missing: art/${id}.jpg`);
  return fs.readFileSync(f);
}

export const marketingArtDataUri = (id: string): string =>
  `data:image/jpeg;base64,${Buffer.from(marketingArtBytes(id))
    .toString("base64")}`;
