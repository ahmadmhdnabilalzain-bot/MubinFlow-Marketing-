// The whole library as one list of items, built once from the
// repository: effects (packages/site-shaders), web techniques and
// sound notes (skills), and the design-system notes.
import path from "node:path";
import { fileURLToPath } from "node:url";
import { MARKETING_OFFERED_EFFECTS, PRESET_NAMES }
  from "@payroll/marketing-site-shaders";
import { EFFECT_META } from "./effect-meta";
import { readSoundItems, readWebItems, WEB_DIR } from "./read-library";
import type { MarketingItem, MarketingKind } from "./types";

export type MarketingCatalogue = {
  root: string;
  items: MarketingItem[];
  byId: Map<string, MarketingItem>;
};

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const MARKETING_REPO_ROOT = path.resolve(HERE, "../../..");

const DESIGN: MarketingItem[] = [
  { id: "design/design-md-guide", kind: "design",
    title: "DESIGN.md: how a builder reads and keeps one",
    summary: "The convention: colour roles, approved text pairs, type, "
      + "spacing, radius, motion, and what to avoid.",
    tags: ["design-md", "guide", "tokens"], moods: [], stacks: [],
    weight: "light", source: `${WEB_DIR}/design-md.md` },
  { id: "design/from-identity", kind: "design",
    title: "DESIGN.md from a signed brand identity",
    summary: "Generate a client's DESIGN.md from their identity: "
      + "palette, contrast pairs measured by WCAG and APCA, type.",
    tags: ["design-md", "identity", "generate", "brand"], moods: [],
    stacks: [], weight: "light",
    source: "packages/brand-kit/src/design-md.ts" },
];

function effects(): MarketingItem[] {
  return [...PRESET_NAMES, ...MARKETING_OFFERED_EFFECTS].map((name) => {
    const m = EFFECT_META[name];
    if (!m) throw new Error(`effect ${name} has no row in effect-meta`);
    return { id: `effect/${name}`, kind: "effect" as const,
      title: name[0]!.toUpperCase() + name.slice(1) + " effect",
      summary: m.summary, tags: m.tags, moods: m.moods,
      stacks: ["html", "webgl"], weight: m.weight,
      source: "packages/site-shaders/src", needsPictures: m.pictures };
  });
}

/** Builds the catalogue; throws when an id repeats or a row is missing. */
export function marketingBuildCatalogue(root = MARKETING_REPO_ROOT):
  MarketingCatalogue {
  const items = [...effects(), ...readWebItems(root), ...DESIGN,
    ...readSoundItems(root)];
  const byId = new Map<string, MarketingItem>();
  for (const it of items) {
    if (byId.has(it.id)) throw new Error(`duplicate id: ${it.id}`);
    byId.set(it.id, it);
  }
  return { root, items, byId };
}

export function marketingCounts(c: MarketingCatalogue):
  Record<MarketingKind, number> {
  const out = { effect: 0, library: 0, sound: 0, design: 0 };
  for (const it of c.items) out[it.kind]++;
  return out;
}
