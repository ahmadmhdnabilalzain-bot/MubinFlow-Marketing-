// Reads the team-only notes that tie a shipped look to its catalogue
// page (docs/references/shader-looks-sources.json). Used by the live
// scripts and tests, never by the shipped package.
import { readFileSync } from "node:fs";
import { SOURCES } from "./gen-looks";
import type { MarketingLookRow } from "../src/looks/types";

let cache: Record<string, string> | undefined;
/** Look id to catalogue url. */
export const sources = (): Record<string, string> => {
  if (cache) return cache;
  const j = JSON.parse(readFileSync(SOURCES, "utf8")) as
    { base: string; pages: Record<string, string> };
  return cache = Object.fromEntries(Object.entries(j.pages)
    .map(([id, slug]) => [id, j.base + slug]));
};

/** The catalogue urls a look answers (from its neutral ids). */
export const answersOf = (l: MarketingLookRow): string[] =>
  l.answers.map((a) => sources()[a] ?? a);
