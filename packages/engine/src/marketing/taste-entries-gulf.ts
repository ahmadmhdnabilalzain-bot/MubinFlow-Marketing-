// Gulf cliches, from skills/taste/gulf-cliches.md (read 2026-12-10).
// A cliche is a default, not a ban: it passes when the idea needs it,
// the work is fresher than the benchmark and the Gulf reader signs it,
// so a reason on file waives it. Lanterns and crescents are no fault in
// a Ramadan or Eid piece.
import { tasteAr, tasteEn } from "./taste-entry";
import type { MarketingTasteEntry } from "./taste-entry";

const C = { kind: "cliche" } as const;
const SEASON = ["ramadan", "eid"] as const;
const WHY = "A Gulf default the whole category already uses; ";

export const MARKETING_TASTE_GULF: readonly MarketingTasteEntry[] = [
  tasteEn("gulf-en-skyline", "\\b(?:skyline|drone shots? at dusk|" +
    "city at dusk)\\b", WHY + "a skyline is not an idea.",
    "One specific street, shop or ritual at human height.", C),
  tasteEn("gulf-en-dunes", "\\b(?:sand )?dunes?\\b|\\blone (?:4x4|" +
    "off-road vehicle)\\b", WHY + "dunes stand for \"Arabia\".",
    "The real desert work or tourism of the product, or leave it.", C),
  tasteEn("gulf-en-lantern", "\\b(?:lanterns?|fanous|fanoos|crescents?)" +
    "\\b", WHY + "seasonal symbols outside the season.",
    "Nothing seasonal unless the season is the idea.",
    { ...C, seasons: SEASON }),
  tasteEn("gulf-en-gold-black", "\\bgold(?:en)? (?:and|on|&) black\\b",
    WHY + "gold on black as the signal of premium.",
    "A quiet palette from the product's own materials.", C),
  tasteEn("gulf-en-local-props", "\\b(?:falcons?|dhows?|dallah|" +
    "coffee pots?|dates)\\b", WHY + "props as shorthand for local.",
    "A detail only a resident knows.", { ...C, weight: "weak" }),
  tasteEn("gulf-en-tradition", "\\b(?:where|blend of|marriage of) " +
    "tradition (?:meets|and) (?:modernity|innovation|the future)\\b",
    WHY + "the tradition-and-modernity line.",
    "Show one real tie between the two.", C),
  tasteEn("gulf-en-future-city", "\\b(?:city of the future|future " +
    "city|city of dreams|land of opportunity|jewel of the gulf)\\b",
    WHY + "mega-scale future-city talk.",
    "A small human moment that proves the claim.", C),
  tasteEn("gulf-en-family-iftar", "\\bfamily iftar\\b",
    WHY + "the stock family table.",
    "The real hour before: traffic, a delivery rider, the last run.",
    { ...C, seasons: SEASON }),
  tasteAr("gulf-ar-lantern", "فانوس",
    WHY + "a seasonal symbol outside the season.",
    "Nothing seasonal unless the season is the idea.",
    { ...C, seasons: SEASON }),
  tasteAr("gulf-ar-crescent", "هلال",
    WHY + "a seasonal symbol outside the season.",
    "Nothing seasonal unless the season is the idea.",
    { ...C, seasons: SEASON, weight: "weak" }),
  tasteAr("gulf-ar-dunes", "كثبان رملية",
    WHY + "dunes stand for the region.",
    "The real desert work of the product, or leave it.", C),
  tasteAr("gulf-ar-skyline", "أفق المدينة",
    WHY + "a skyline is not an idea.",
    "One specific street, shop or ritual at human height.", C),
  tasteAr("gulf-ar-tradition", "يجمع بين الأصالة والمعاصرة",
    WHY + "the tradition-and-modernity line.",
    "Show one real tie between the two.", C),
  tasteAr("gulf-ar-falcon", "الصقر",
    WHY + "a prop as shorthand for local.",
    "A detail only a resident knows.", { ...C, weight: "weak" }),
];
