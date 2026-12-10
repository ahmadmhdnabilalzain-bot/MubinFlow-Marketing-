// Camera vocabulary and visual styles for the storyboard: the words a
// shot list uses, and what each becomes in a prompt.

export const SIZES = ["wide", "medium", "close-up", "extreme-close-up",
  "over-shoulder"] as const;
export const ANGLES = ["eye-level", "low", "high"] as const;
export const MOVES = ["static", "push-in", "pull-out", "pan", "track",
  "handheld", "crane"] as const;
export type Size = (typeof SIZES)[number];
export type Angle = (typeof ANGLES)[number];
export type Move = (typeof MOVES)[number];

export const SIZE_TEXT: Record<Size, string> = {
  wide: "wide establishing shot", medium: "medium shot",
  "close-up": "close-up", "extreme-close-up": "extreme close-up",
  "over-shoulder": "over-the-shoulder shot",
};
export const ANGLE_TEXT: Record<Angle, string> = {
  "eye-level": "eye-level", low: "low angle", high: "high angle",
};
export const MOVE_TEXT: Record<Move, string> = {
  static: "locked-off camera", "push-in": "slow push-in",
  "pull-out": "slow pull-out", pan: "smooth pan",
  track: "tracking shot following the subject",
  handheld: "handheld camera", crane: "rising crane move",
};

/** The lens look each size is given in the continuity sheet. */
export const LENS_OF: Record<Size, { id: string; note: string }> = {
  wide: { id: "lens-24", note: "24 mm wide lens, deep focus" },
  medium: { id: "lens-35", note: "35 mm lens, natural depth" },
  "close-up": { id: "lens-85", note: "85 mm lens, shallow depth" },
  "extreme-close-up": { id: "lens-100", note: "100 mm macro, very shallow" },
  "over-shoulder": { id: "lens-50", note: "50 mm lens, soft foreground" },
};

/** The light look each time of day is given. */
export const LIGHT_OF = {
  day: { id: "light-day", note: "clear daylight, soft shadows" },
  night: { id: "light-night", note: "night, practical lamps, cool shadow" },
  dawn: { id: "light-dawn", note: "low pink dawn light, long shadows" },
  dusk: { id: "light-dusk", note: "warm dusk light, deep amber glow" },
} as const;

export type Style = { id: string; note: string };

/** Visual styles, switched with one word. */
export const STYLES: Record<string, Style> = {
  realistic: { id: "style-realistic",
    note: "photoreal live-action look, natural skin, film grain" },
  "cartoon-2d": { id: "style-cartoon-2d",
    note: "flat 2D cartoon, clean outlines, bold colour" },
  "animated-3d": { id: "style-animated-3d",
    note: "stylised 3D animation, soft global light" },
  "stop-motion": { id: "style-stop-motion",
    note: "stop-motion puppets, visible craft texture" },
  watercolour: { id: "style-watercolour",
    note: "watercolour painting, soft edges, paper grain" },
};

export const styleNames = () => Object.keys(STYLES);
