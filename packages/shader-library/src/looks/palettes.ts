// Our own palettes: five colours dark to light, then the backdrop.
// Names are ours; each look takes one by index (see live/gen-looks.ts).
export type MarketingPalette = { name: string; hex: readonly string[] };

export const MARKETING_PALETTES: readonly MarketingPalette[] = [
  { name: "Lagoon", hex: ["#031c2e", "#0a5c8c", "#13b8c9", "#9be7d9",
    "#f1fff8", "#02121c"] },
  { name: "Ember", hex: ["#1a0705", "#7a1408", "#e2501a", "#ffb347",
    "#fff3d6", "#0d0402"] },
  { name: "Orchid", hex: ["#150726", "#5b21b6", "#c026d3", "#f5a3d9",
    "#fff1fb", "#0b0316"] },
  { name: "Cobalt", hex: ["#050b2e", "#1634b4", "#3b82f6", "#9cc4ff",
    "#f2f7ff", "#030720"] },
  { name: "Meadow", hex: ["#06200f", "#14783a", "#58c45a", "#d4f06a",
    "#fdffe6", "#031208"] },
  { name: "Rose", hex: ["#240612", "#9f1239", "#f0527a", "#ffb8c6",
    "#fff2f4", "#14030a"] },
  { name: "Saffron", hex: ["#201300", "#a35a00", "#f5a30a", "#ffe066",
    "#fffbe0", "#120900"] },
  { name: "Slate", hex: ["#0d1117", "#2a3441", "#5c6b7d", "#aab6c4",
    "#f1f4f7", "#080b0f"] },
  { name: "Glacier", hex: ["#061826", "#1c5d7f", "#5fb4d6", "#cdeefa",
    "#ffffff", "#030d15"] },
  { name: "Dusk", hex: ["#12082b", "#3a2a86", "#d1507f", "#ff9a62",
    "#ffe9cf", "#0a041a"] },
  { name: "Jade", hex: ["#03211d", "#0d7a63", "#2fc9a0", "#b4f0d8",
    "#f2fff9", "#021410"] },
  { name: "Copper", hex: ["#1b0c05", "#7b3412", "#c9772e", "#f0c590",
    "#fff4e6", "#0e0603"] },
];

export const marketingPaletteAt = (i: number): MarketingPalette =>
  MARKETING_PALETTES[((i % MARKETING_PALETTES.length)
    + MARKETING_PALETTES.length) % MARKETING_PALETTES.length]!;
