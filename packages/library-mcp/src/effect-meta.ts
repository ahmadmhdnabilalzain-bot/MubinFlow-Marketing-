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
  orb: { summary: "Plasma globe in ink and gold with orbit rings and a "
    + "dial; the pointer tilts it.", moods: ["bold", "tech", "dark",
    "futuristic"], tags: ["hero", "globe", "plasma", "rings"],
  weight: "rich", pictures: false },
  blob: { summary: "Orrery: a ribbed cobalt body, a glowing orbit ring "
    + "with a glass torus, a satin pill and a bead.", moods: ["playful",
    "premium", "bold"], tags: ["hero", "3d", "orrery", "cobalt"],
  weight: "rich", pictures: false },
  glass: { summary: "Bevelled eight-pointed glass star with an engraved "
    + "inner star over sliding light bars, on a dark ink palette.",
    moods: ["premium", "tech", "dark"],
    tags: ["hero", "3d", "glass", "star", "refraction"],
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
  film: { summary: "Dark film strip that hops frame by frame and rests "
    + "on a lit hero frame; the frame under the pointer plays.",
    moods: ["cinematic", "editorial", "dark"],
    tags: ["video", "cards", "film", "showreel"],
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
  helix: { summary: "Picture cards climb a 3D spiral; near cards are "
    + "large and sharp, the far side fades.", moods: ["editorial",
    "premium", "playful"], tags: ["gallery", "cards", "helix", "3d"],
  weight: "rich", pictures: true },
  sculpt: { summary: "Banded satin sculpture in soft studio light, "
    + "lit in the brand colours; the pointer turns it.", moods:
    ["premium", "soft", "bold"], tags: ["hero", "3d", "satin",
    "sculpture"], weight: "rich", pictures: false },
  glow: { summary: "Nested pointed glass arches on black, with a "
    + "prismatic light wedge, a floor reflection and motes.", moods:
    ["dark", "premium", "cinematic"], tags: ["hero", "glass", "arches",
    "light"], weight: "rich", pictures: false },
  star: { summary: "Four-point star cut from a diamond frame filled "
    + "with rising columns of coloured light.", moods: ["dark",
    "tech", "futuristic"], tags: ["hero", "star", "portal", "light"],
  weight: "rich", pictures: false },
};
