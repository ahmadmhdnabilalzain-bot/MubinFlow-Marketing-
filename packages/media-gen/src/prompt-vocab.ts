// The camera, motion, light and ending words the builders accept, with
// the plain words people use for each. A word not here is refused: the
// builder never passes an unknown shot term to a model. The list is
// ours, written from the shot language crews use and the packs'
// camera-and-motion-words framework.

export type VocabKind = "size" | "angle" | "move" | "speed" | "light";

const SIZE: Record<string, string[]> = {
  "extreme wide": ["extreme long", "establishing", "very wide"],
  "wide": ["long shot", "full shot", "wide shot"],
  "medium wide": ["cowboy", "medium long", "three-quarter"],
  "medium": ["mid shot", "waist up", "medium shot"],
  "medium close-up": ["mcu", "chest up"],
  "close-up": ["close", "closeup", "close up", "tight"],
  "extreme close-up": ["ecu", "extreme close", "detail"],
  "macro": ["macro shot"],
};

const ANGLE: Record<string, string[]> = {
  "eye-level": ["eye level", "straight on", "neutral"],
  "low angle": ["low", "from below", "worm's eye"],
  "high angle": ["high", "from above"],
  "overhead": ["top down", "top-down", "birds eye", "flat lay"],
  "profile": ["side on", "side-on"],
  "over-the-shoulder": ["over the shoulder", "ots"],
  "first-person": ["pov", "point of view", "first person"],
  "three-quarter": ["3/4", "front three-quarter"],
};

const MOVE: Record<string, string[]> = {
  "locked-off": ["static", "locked", "tripod", "no camera move"],
  "push-in": ["push in", "dolly in", "zoom in", "move in"],
  "pull-out": ["pull out", "pull back", "dolly out", "zoom out"],
  "pan": ["pan left", "pan right"],
  "tilt up": ["tilt-up"],
  "tilt down": ["tilt-down"],
  "lateral track": ["track", "tracking", "truck", "slide"],
  "orbit": ["arc", "circle", "revolve"],
  "follow": ["follow shot", "tracking behind"],
  "crane up": ["crane", "boom up", "rise"],
  "handheld": ["hand-held", "shaky", "documentary"],
  "aerial": ["drone", "fly over", "flyover"],
  "dolly zoom": ["vertigo", "contra-zoom"],
  "rack focus": ["pull focus", "focus shift"],
  "whip-pan": ["whip pan", "swish pan"],
  "fpv": ["fpv drone"],
};

const SPEED: Record<string, string[]> = {
  "slow": ["slowly", "gentle", "gentle drift", "creep"],
  "steady": ["medium", "moderate", "even"],
  "fast": ["quick", "rapid", "fast-paced"],
};

const LIGHT: Record<string, string[]> = {
  "window light": ["natural window light", "daylight from a window"],
  "golden hour": ["sunset light", "low sun", "magic hour"],
  "soft overcast": ["overcast", "cloudy", "diffused daylight"],
  "hard sun": ["midday sun", "direct sun", "harsh sun"],
  "softbox": ["studio light", "studio softbox", "three-point"],
  "practical lamps": ["lamplight", "warm lamps", "practicals"],
  "neon": ["neon signs", "neon glow"],
  "low-key": ["moody", "chiaroscuro", "single source"],
  "blue hour": ["dusk", "twilight"],
};

const TABLES: Record<VocabKind, Record<string, string[]>> =
  { size: SIZE, angle: ANGLE, move: MOVE, speed: SPEED, light: LIGHT };

const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, " ");

/** The canonical word for what was written, or undefined. */
export function canon(kind: VocabKind, word: string): string | undefined {
  const w = norm(word);
  for (const [c, alts] of Object.entries(TABLES[kind])) {
    if (c === w || alts.some((a) => norm(a) === w)) return c;
  }
  return undefined;
}

/** The canonical words of one kind, for a refusal message. */
export const known = (kind: VocabKind): string[] =>
  Object.keys(TABLES[kind]);

/** Moves that smear or wobble a face or hands: not on a close face. */
export const FACE_RISK = new Set(["handheld", "whip-pan", "fpv",
  "dolly zoom", "orbit"]);
/** Moves that need open space: not for tight shots. */
export const SPACE_MOVES = new Set(["aerial", "crane up", "fpv"]);
/** Moves safe for people, products and food. */
export const SAFE_MOVES = new Set(["locked-off", "push-in", "pull-out",
  "pan", "tilt up", "tilt down", "lateral track", "follow"]);

export const TIGHT = new Set(["close-up", "extreme close-up",
  "medium close-up", "macro"]);

/** The phrase written for each ending, by what happens next. */
export const ENDINGS: Record<string, string> = {
  "resolve": "The action completes and the motion settles; the result "
    + "is readable in the last frame.",
  "extension-anchor": "At the end, motion, gaze and camera are still "
    + "moving in the same direction; do not come to rest.",
  "loop-seam": "The last frame matches the first in position, motion "
    + "phase, exposure and sound, so the clip can loop.",
  "hero-hold": "The subject ends stable and unobstructed, held still "
    + "for the last second, fully legible.",
  "edit-point": "The picture and sound land cleanly on the last frame, "
    + "ready to cut on.",
  "reveal": "The peak of the action lands on the final frame.",
};

/** Words that ask for text in the picture or on screen. */
export const SCREEN_TEXT = [
  "subtitle", "subtitles", "caption", "captions", "lower third",
  "title card", "logo text", "text overlay", "on-screen text",
  "written on", "the words", "lettering", "slogan on",
];

/** Hollow boosters: keywords that crowd out facts. */
export const BOOSTERS = [
  "8k", "4k", "masterpiece", "award-winning", "trending on artstation",
  "unreal engine", "ultra-realistic", "hyper-detailed", "stunning",
  "breathtaking", "best quality", "highly detailed",
];

/** Words that make a platform classifier refuse a benign prompt, in
 * classes. A hit is a review flag, never a verdict. */
export const CUES: Record<string, string[]> = {
  weapon: ["knife", "gun", "pistol", "rifle", "sword", "dagger",
    "machete", "bullet", "grenade"],
  violence: ["blood", "gore", "stab", "shoot", "corpse", "wound",
    "execution"],
  minors: ["child", "children", "kid", "toddler", "schoolgirl"],
};

/** Internal planning words that must never reach a model. */
export const LABELS = ["power shift", "hidden want", "subtext",
  "dramatic function", "felt_intent", "prompt_carriers"];
