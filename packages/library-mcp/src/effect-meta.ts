// What each live effect is for, in plain words, so a brief can find it.
// Written beside the shaders in packages/site-shaders: when an effect
// is added there, the catalogue test fails until a row is added here.
import type { MarketingWeight } from "./types";

export type EffectMeta = { summary: string; moods: string[];
  tags: string[]; weight: MarketingWeight; pictures: boolean };

export const EFFECT_META: Record<string, EffectMeta> = {
  grain: { summary: "Soft grained gradient background in the brand "
    + "colours.", moods: ["calm", "warm", "quiet"],
  tags: ["background", "gradient", "grain", "hero"],
  weight: "light", pictures: false },
  mesh: { summary: "Slow mesh gradient: colour pools drifting behind "
    + "the page.", moods: ["calm", "soft", "friendly"],
  tags: ["background", "gradient", "mesh", "hero"],
  weight: "light", pictures: false },
  noise: { summary: "Quiet flowing noise field as a page background.",
    moods: ["calm", "quiet", "minimal"],
    tags: ["background", "noise", "texture"],
    weight: "light", pictures: false },
  orb: { summary: "Glass sphere with a turning energy field, filaments "
    + "and a halo; the pointer tilts it.", moods: ["bold", "tech",
    "dark", "futuristic"], tags: ["hero", "sphere", "plasma", "glass"],
  weight: "rich", pictures: false },
  blob: { summary: "Soft 3D blob in brushed metal lit by the brand "
    + "colours.", moods: ["playful", "premium", "soft"],
  tags: ["hero", "3d", "metal", "sphere"],
  weight: "rich", pictures: false },
  glass: { summary: "Glass sphere with chromatic refraction.",
    moods: ["premium", "tech", "clean"],
    tags: ["hero", "3d", "glass", "refraction"],
    weight: "rich", pictures: false },
  gallery: { summary: "Curved 3D card gallery the viewer sits inside; "
    + "edge cards grow and tilt.", moods: ["editorial", "premium",
    "immersive"], tags: ["gallery", "cards", "portfolio", "3d"],
  weight: "rich", pictures: true },
  chroma: { summary: "Card gallery whose outer cards smear and split "
    + "into red and blue fringes.", moods: ["bold", "playful",
    "experimental"], tags: ["gallery", "cards", "chromatic", "3d"],
  weight: "rich", pictures: true },
  tunnel: { summary: "Square corridor of folded panels streaming toward "
    + "the viewer, moved by scroll.", moods: ["immersive", "bold",
    "dark"], tags: ["slider", "scroll", "tunnel", "3d"],
  weight: "rich", pictures: true },
  film: { summary: "Two film strips slide past; the frame under the "
    + "pointer lifts and shows a play button.", moods: ["cinematic",
    "editorial", "dark"], tags: ["video", "cards", "film", "showreel"],
  weight: "rich", pictures: true },
  tilt: { summary: "Card that leans toward the pointer with a moving "
    + "glare and a floating chip.", moods: ["premium", "clean",
    "playful"], tags: ["card", "pointer", "parallax", "product"],
  weight: "standard", pictures: true },
  wobble: { summary: "Card picture that ripples around the pointer.",
    moods: ["playful", "bold", "experimental"],
    tags: ["card", "pointer", "ripple", "product"],
    weight: "standard", pictures: true },
  beams: { summary: "Thin light beams falling over a dark ground with "
    + "pulses that land in a glow.", moods: ["dark", "tech", "bold",
    "futuristic"], tags: ["background", "beams", "hero", "light"],
  weight: "standard", pictures: false },
  marquee: { summary: "3D wall of cards, columns sliding in opposite "
    + "directions and fading with distance.", moods: ["bold",
    "energetic", "editorial"], tags: ["cards", "wall", "marquee",
    "portfolio"], weight: "rich", pictures: true },
  carousel: { summary: "Flat card carousel: large centre card, the "
    + "rest smaller and dimmer.", moods: ["clean", "calm", "premium"],
  tags: ["cards", "carousel", "slider", "product"],
  weight: "standard", pictures: true },
  helix: { summary: "Picture cards climbing a spiral around a tilted "
    + "axis: near cards large and sharp, far ones veiled; scroll winds "
    + "it on.", moods: ["editorial", "premium", "immersive"],
  tags: ["gallery", "cards", "helix", "3d", "scroll"],
  weight: "rich", pictures: true },
  sculpt: { summary: "Satin banded sphere in soft studio light, lobes "
    + "breathing; the pointer turns it.", moods: ["premium", "soft",
    "bold"], tags: ["hero", "3d", "sculpture", "sphere"],
  weight: "rich", pictures: false },
  glow: { summary: "Four glass panes in a cross lit by wandering "
    + "light with a split-colour fringe; the pointer pulls the light.",
  moods: ["dark", "tech", "premium", "futuristic"],
  tags: ["hero", "glass", "light", "bloom"],
  weight: "rich", pictures: false },
  star: { summary: "Rounded diamond frame with a four-point star "
    + "cut out, filled with rising light columns and a drifting grid.",
  moods: ["dark", "bold", "tech", "futuristic"],
  tags: ["hero", "portal", "light", "frame"],
  weight: "rich", pictures: false },
};
