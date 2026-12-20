// Every logo of the library, in one list, and the lookups over it.
import { marketingLogoSvgOf } from "./build";
import { BAN_TAGS } from "./ban-tags";
import { KIT_LOGOS } from "./marks-kit";
import { MARKETING_LOGO_META } from "./meta";
import { BRUSH } from "./marks-brush";
import { NATURE } from "./marks-nature";
import { RADIAL } from "./marks-radial";
import { SOLID } from "./marks-solid";
import { STROKE } from "./marks-stroke";
import { V3 } from "./marks-v3";
import { V2 } from "./marks-v2";
import { TILE_A } from "./marks-tile-a";
import { TILE_B } from "./marks-tile-b";
import type { MarketingLogo, MarketingLogoOptions } from "./types";

const MARKS = [...RADIAL, ...STROKE, ...TILE_A, ...TILE_B, ...SOLID,
  ...NATURE, ...BRUSH, ...V2, ...V3];

export const MARKETING_LOGOS: MarketingLogo[] = MARKS.map((m) => {
  const meta = MARKETING_LOGO_META[m.id];
  if (!meta) throw new Error(`logo ${m.id} has no row in meta.ts`);
  return { ...m, ...meta,
    tags: [...meta.tags, ...(BAN_TAGS[m.id] ?? [])] };
});

/** Marks drawn for the kit: beside the catalogue's 75, not among them. */
export const MARKETING_KIT_LOGOS: MarketingLogo[] = KIT_LOGOS.map((l) => ({
  ...l, tags: [...l.tags, ...(BAN_TAGS[l.id] ?? [])] }));

export const marketingLogo = (id: string): MarketingLogo => {
  const l = MARKETING_LOGOS.find((x) => x.id === id)
    ?? MARKETING_KIT_LOGOS.find((x) => x.id === id);
  if (!l) throw new Error(`no logo "${id}" in the library`);
  return l;
};

/** The svg of one logo (the whole lockup unless `part: "mark"`). */
export const marketingLogoSvg = (id: string,
  o: MarketingLogoOptions = {}): string =>
  marketingLogoSvgOf(marketingLogo(id), o);
