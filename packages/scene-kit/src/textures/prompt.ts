// The words that ask an image model for a flat, tileable material.
// Image models draw scenes, so the prompt says what a texture is:
// seen straight on, evenly lit, no object, no border, no lettering.
export type TextureStyle = "photo" | "stylised" | "painted";
export type MapKind = "albedo" | "height" | "roughness";

export type TextureSpec = {
  /** What the material is: "weathered sandstone wall". */
  subject: string;
  style?: TextureStyle;
  /** Colours or mood: "warm sand, faint gold dust". */
  palette?: string;
  /** Scale cue: "bricks about 20 cm wide". */
  scale?: string;
  /** Tiles on both axes, one, or not at all. */
  seamless?: "both" | "x" | "y" | "none";
  /** Pixel size asked for; models give the nearest listed size. */
  width?: number;
  height?: number;
  seed?: number;
  /** Which map the picture is: albedo is the colour. */
  map?: MapKind;
};

export const MAX_PROMPT = 1200;
const STYLE: Record<TextureStyle, string> = {
  photo: "photographic, true to life detail",
  stylised: "clean stylised game-art look, simple shapes",
  painted: "hand-painted look, visible brush texture",
};
const MAP: Record<MapKind, string> = {
  albedo: "flat base colour only, no baked shadows or highlights",
  height: "greyscale height map, white is high, black is low",
  roughness: "greyscale roughness map, white is rough, black is glossy",
};

const clean = (s: string) => s.replace(/\s+/g, " ").trim();

/** Words in a subject that would turn a texture into a scene. */
const SCENE_WORDS = /\b(person|people|man|woman|face|logo|text|sign|room)\b/i;

export function texturePrompt(s: TextureSpec): string {
  const subject = clean(s.subject);
  if (!subject) throw new Error("texture: a subject is needed");
  if (SCENE_WORDS.test(subject)) {
    throw new Error(`texture: "${subject}" names a scene or lettering, `
      + "not a material");
  }
  const parts = [`Seamless texture of ${subject}`,
    s.palette ? clean(s.palette) : "", s.scale ? clean(s.scale) : "",
    STYLE[s.style ?? "photo"], MAP[s.map ?? "albedo"],
    "seen straight on, filling the whole frame, even soft light, "
    + "no perspective, no horizon, no border, no vignette, no text, "
    + "no watermark"];
  const mode = s.seamless ?? "both";
  if (mode !== "none") {
    const where = mode === "both" ? "all four edges"
      : mode === "x" ? "the left and right edges" : "the top and bottom edges";
    parts.push(`pattern continues across ${where} so it tiles with no seam`);
  }
  const text = parts.filter(Boolean).join(". ") + ".";
  if (text.length > MAX_PROMPT) {
    throw new Error(`texture: prompt is ${text.length} characters; `
      + `at most ${MAX_PROMPT}`);
  }
  return text;
}
